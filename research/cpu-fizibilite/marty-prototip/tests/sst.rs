//! SingleStepTests 8086 v2 minimal/core alt kümesi (sst/secim.txt).
//! Önce: powershell -File sst\indir.ps1. Dosyalar yoksa sınama açıkça "atlandı" der.
//! Her uyuşmazlık sst/bilinen.txt içinde sınıflandırılmış olmalı; sınıflandırılmamış
//! fark sınamayı düşürür. Hiçbir test sessizce çıkarılmaz.

#[path = "sst/moo.rs"]
mod moo;

use std::collections::{BTreeMap, HashMap, HashSet};
use std::path::Path;

#[derive(Default)]
struct Tally {
    files: usize,
    total: usize,
    pass: usize,
    fail_known: usize,
    fail_new: usize,
    revoked: usize,
    hung: usize,
}

#[test]
fn singlesteptests_8086_alt_kume() {
    let root = Path::new(env!("CARGO_MANIFEST_DIR"));
    let dir = root.join("ext/sst/core");
    if !dir.exists() {
        println!("ATLANDI: ext/sst/core yok (sst\\indir.ps1 çalıştırın)");
        return;
    }
    let use_queue = std::env::var("SST_KUYRUKSUZ").is_err();
    let revoked: HashSet<String> =
        std::fs::read_to_string(root.join("ext/sst/revocation_list.txt"))
            .unwrap_or_default()
            .lines()
            .filter(|l| !l.starts_with('#') && !l.trim().is_empty())
            .map(|l| l.trim().to_lowercase())
            .collect();
    // bilinen.txt: "<dosya> <test sırası> <sınıf> <açıklama>"
    let known: HashMap<(String, u32), String> =
        std::fs::read_to_string(root.join("sst/bilinen.txt"))
            .unwrap_or_default()
            .lines()
            .filter(|l| !l.starts_with('#') && !l.trim().is_empty())
            .map(|l| {
                let p: Vec<&str> = l.splitn(4, ' ').collect();
                (
                    (p[0].to_string(), p[1].parse().unwrap()),
                    format!("{} {}", p[2], p.get(3).unwrap_or(&"")),
                )
            })
            .collect();

    let mut fam: BTreeMap<String, Tally> = BTreeMap::new();
    let mut report = String::new();
    let mut order = Vec::new();
    let mut queued = 0usize;
    for line in std::fs::read_to_string(root.join("sst/secim.txt"))
        .unwrap()
        .lines()
    {
        if line.starts_with('#') || line.trim().is_empty() {
            continue;
        }
        let mut it = line.split_whitespace();
        let family = it.next().unwrap().to_string();
        order.push(family.clone());
        for f in it {
            let moo = moo::read_moo_gz(&dir.join(format!("{f}.MOO.gz")));
            assert_eq!(moo.cpu_id, "8086", "{f}: 8086 dışı dosya");
            let t = fam.entry(family.clone()).or_default();
            t.files += 1;
            for test in &moo.tests {
                t.total += 1;
                if !test.init.queue.is_empty() {
                    queued += 1;
                }
                if let Ok(only) = std::env::var("SST_TEK") {
                    if only != format!("{f}:{}", test.index) {
                        continue;
                    }
                }
                if revoked.contains(&test.hash) {
                    t.revoked += 1;
                    report.push_str(&format!("{f} {} GERI_ALINDI {}\n", test.index, test.name));
                    continue;
                }
                if std::env::var("SST_IZ").is_ok() {
                    eprintln!("iz {f} {} {:02X?}", test.index, test.bytes);
                }
                // Her test süre sınırlı ayrı iş parçacığında: MartyPC adımdan dönmezse
                // test "takıldı" olarak raporlanır (iş parçacığı bırakılır).
                let (tx, rx) = std::sync::mpsc::channel();
                let (tc, mc) = (test.clone(), moo.file_mask);
                std::thread::spawn(move || {
                    let mut r = moo::Runner::new();
                    let _ = tx.send(r.run(&tc, &mc, use_queue));
                });
                let o = match rx.recv_timeout(std::time::Duration::from_secs(3)) {
                    Ok(o) => o,
                    Err(_) => {
                        t.hung += 1;
                        moo::Outcome {
                            steps: 0,
                            diffs: vec!["TAKILDI: MartyPC step() 3 sn içinde dönmedi".into()],
                        }
                    }
                };
                if o.diffs.is_empty() {
                    t.pass += 1;
                    continue;
                }
                let bytes: String = test
                    .bytes
                    .iter()
                    .map(|b| format!("{b:02X}"))
                    .collect::<Vec<_>>()
                    .join(" ");
                let class = known.get(&(f.to_string(), test.index));
                match class {
                    Some(_) => t.fail_known += 1,
                    None => t.fail_new += 1,
                }
                report.push_str(&format!(
                    "{f} {} [{}] {} | {} | adım {} | {}\n",
                    test.index,
                    class.map(|s| s.as_str()).unwrap_or("SINIFLANDIRILMADI"),
                    test.name,
                    bytes,
                    o.steps,
                    o.diffs.join("; ")
                ));
            }
        }
    }
    let mut sum = Tally::default();
    println!("kuyruk kullanımı: {use_queue}; başlangıç kuyruğu dolu test: {queued}");
    println!(
        "{:<18} {:>5} {:>6} {:>6} {:>8} {:>8} {:>6}",
        "aile", "dosya", "test", "geçti", "bilinen", "yeni", "geri"
    );
    // takılan testler "bilinen" ya da "yeni" sütununa da sayılır
    for name in order {
        let t = &fam[&name];
        println!(
            "{:<18} {:>5} {:>6} {:>6} {:>8} {:>8} {:>6}",
            name, t.files, t.total, t.pass, t.fail_known, t.fail_new, t.revoked
        );
        sum.files += t.files;
        sum.total += t.total;
        sum.pass += t.pass;
        sum.fail_known += t.fail_known;
        sum.fail_new += t.fail_new;
        sum.revoked += t.revoked;
        sum.hung += t.hung;
    }
    println!(
        "{:<18} {:>5} {:>6} {:>6} {:>8} {:>8} {:>6}",
        "TOPLAM", sum.files, sum.total, sum.pass, sum.fail_known, sum.fail_new, sum.revoked
    );
    println!("takılan (step dönmedi): {}", sum.hung);
    std::fs::write(root.join("ext/sst/sonuc.txt"), &report).unwrap();
    println!("ayrıntı: ext/sst/sonuc.txt");
    assert_eq!(sum.fail_new, 0, "sınıflandırılmamış uyuşmazlık var");
}
