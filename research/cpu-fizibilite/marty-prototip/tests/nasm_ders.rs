//! 0.6C.14C müfredat uyumluluğu ölçümü. Mevcut derslerin Assembly örnekleri değiştirilmeden
//! (nasm/ders-kodlari.mts ile) çıkarılır ve kısıtlı NASM katmanından geçirilir.
//! Çalıştırma: node nasm/ders-kodlari.mts > ext/ders-kodlari.txt
//!             cargo test --release --test nasm_ders -- --ignored --nocapture
//! Sonuç: ext/ders-uyum.txt. Dersler bu sınamayla değiştirilmez.

use std::collections::{BTreeMap, HashSet};

use marty_prototip::nasm::{self, Failure, Limits};

#[test]
#[ignore = "ext/ders-kodlari.txt gerekir; ölçüm sınaması"]
fn mufredat_ornekleri() {
    let root = std::path::Path::new(env!("CARGO_MANIFEST_DIR"));
    let text = std::fs::read_to_string(root.join("ext/ders-kodlari.txt"))
        .expect("önce node nasm/ders-kodlari.mts > ext/ders-kodlari.txt");
    let mut records: Vec<(String, String)> = Vec::new();
    let mut head = None;
    let mut body = Vec::new();
    for line in text.lines() {
        if let Some(h) = line.strip_prefix("### ") {
            head = Some(h.to_string());
            body.clear();
        } else if line == "###" {
            records.push((head.take().unwrap(), body.join("\n")));
        } else {
            body.push(line);
        }
    }
    let mut seen = HashSet::new();
    let mut ok = 0usize;
    let mut cats: BTreeMap<String, (usize, Vec<String>)> = BTreeMap::new();
    let mut lessons_ok: BTreeMap<String, (usize, usize)> = BTreeMap::new();
    let lim = Limits::default();
    let unique: Vec<&(String, String)> = records.iter().filter(|r| seen.insert(r.1.clone())).collect();
    for (h, src) in &unique {
        let ders = h.split(" | ").next().unwrap().to_string();
        let e = lessons_ok.entry(ders).or_default();
        e.1 += 1;
        let (key, d) = match nasm::assemble(src, &lim) {
            Ok(_) => {
                ok += 1;
                e.0 += 1;
                continue;
            }
            Err(Failure::Reddedildi(d)) => (format!("denetim {}", d[0].ozgun), d),
            Err(Failure::Hatalar(d)) => {
                let o = &d[0].ozgun;
                let k = o.split(['`', '\'']).next().unwrap_or(o).trim().to_string();
                (format!("nasm {k}"), d)
            }
            Err(f) => (format!("diğer {f:?}"), Vec::new()),
        };
        let c = cats.entry(key).or_default();
        c.0 += 1;
        let line = d
            .first()
            .and_then(|x| src.lines().nth(x.satir.saturating_sub(1)))
            .unwrap_or("");
        c.1.push(format!("{h}: `{}`", line.trim()));
    }
    let mut rep = format!(
        "Kayıt {}, benzersiz {}, derlenen {ok}, derlenmeyen {}\n\n",
        records.len(),
        unique.len(),
        unique.len() - ok
    );
    let mut cv: Vec<_> = cats.into_iter().collect();
    cv.sort_by_key(|c| std::cmp::Reverse(c.1 .0));
    for (k, (n, ex)) in &cv {
        rep.push_str(&format!("{n:5}  {k}\n"));
        for e in ex {
            rep.push_str(&format!("         {e}\n"));
        }
    }
    rep.push_str("\nDers başına (derlenen/benzersiz):\n");
    for (d, (a, b)) in &lessons_ok {
        rep.push_str(&format!("{d} {a}/{b}\n"));
    }
    std::fs::write(root.join("ext/ders-uyum.txt"), &rep).unwrap();
    println!("{}", rep.lines().take(3).collect::<Vec<_>>().join("\n"));
    assert!(ok > 0);
}
