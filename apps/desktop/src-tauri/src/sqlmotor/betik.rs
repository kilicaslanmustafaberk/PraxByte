//! Betiği motorun kabul ettiği parçalara böler. MySQL'de `;` ve `DELIMITER`, SQL Server'da `GO` satırı ayırır.

/// Parçanın betikteki ilk satırı ve metni.
pub type Parca = (usize, String);

fn anlamli(s: &str) -> bool {
    let mut b = s.as_bytes();
    loop {
        let n = b.iter().take_while(|c| c.is_ascii_whitespace()).count();
        b = &b[n..];
        if b.is_empty() {
            return false;
        }
        let kapa = |son: &[u8]| {
            b.windows(son.len())
                .position(|w| w == son)
                .map(|n| n + son.len())
        };
        let yorum = if b.starts_with(b"--") || b.starts_with(b"#") {
            Some(kapa(b"\n"))
        } else if b.starts_with(b"/*") && !b.starts_with(b"/*!") {
            Some(kapa(b"*/"))
        } else {
            None
        };
        match yorum {
            Some(Some(n)) => b = &b[n..],
            Some(None) => return false,
            None => return true,
        }
    }
}

fn satir(s: &str, yer: usize) -> usize {
    s.as_bytes()[..yer].iter().filter(|c| **c == b'\n').count() + 1
}

fn ekle(l: &mut Vec<Parca>, betik: &str, bas: usize, bit: usize) {
    let p = &betik[bas..bit];
    if anlamli(p) {
        let yer = bas + (p.len() - p.trim_start().len());
        l.push((satir(betik, yer), p.trim().to_owned()));
    }
}

/// mysql istemcisi gibi: `DELIMITER //` satırı ayırıcıyı değiştirir ve sunucuya gitmez.
pub fn mysql(betik: &str) -> Vec<Parca> {
    let b = betik.as_bytes();
    let mut l = Vec::new();
    let mut ayirici = String::from(";");
    let (mut i, mut bas) = (0, 0);
    while i < b.len() {
        let satir_basi = i == 0 || b[i - 1] == b'\n';
        if satir_basi && !anlamli(&betik[bas..i]) {
            let bit = b[i..]
                .iter()
                .position(|c| *c == b'\n')
                .map_or(b.len(), |n| i + n);
            let mut s = betik[i..bit].split_whitespace();
            if s.next()
                .is_some_and(|x| x.eq_ignore_ascii_case("DELIMITER"))
            {
                if let Some(a) = s.next() {
                    a.clone_into(&mut ayirici);
                }
                i = (bit + 1).min(b.len());
                bas = i;
                continue;
            }
        }
        if betik[i..].starts_with(&ayirici) {
            ekle(&mut l, betik, bas, i);
            i += ayirici.len();
            bas = i;
            continue;
        }
        let kapa = |son: &[u8], bas: usize| {
            b[bas.min(b.len())..]
                .windows(son.len())
                .position(|w| w == son)
                .map_or(b.len(), |n| bas + n + son.len())
        };
        i = match b[i] {
            t @ (b'\'' | b'"' | b'`') => {
                let mut j = i + 1;
                while j < b.len() && b[j] != t {
                    j += if b[j] == b'\\' && t != b'`' { 2 } else { 1 };
                }
                (j + 1).min(b.len())
            }
            b'#' => kapa(b"\n", i + 1),
            // MySQL'de `--` ancak ardından boşluk gelirse yorumdur.
            b'-' if b.get(i + 1) == Some(&b'-')
                && b.get(i + 2).is_none_or(u8::is_ascii_whitespace) =>
            {
                kapa(b"\n", i + 2)
            }
            b'/' if b.get(i + 1) == Some(&b'*') => kapa(b"*/", i + 2),
            _ => i + 1,
        };
        while i < b.len() && !betik.is_char_boundary(i) {
            i += 1;
        }
    }
    ekle(&mut l, betik, bas, b.len());
    l
}

/// SQL Server yığınları: yalnız `GO` yazan satır yığını bitirir. Tırnak ve yorum içindeki satır sayılmaz.
pub fn mssql(betik: &str) -> Vec<Parca> {
    let b = betik.as_bytes();
    let mut l = Vec::new();
    let (mut i, mut bas) = (0, 0);
    let mut acik: Option<u8> = None; // ' " ] ya da yorum için *
    while i < b.len() {
        if acik.is_none() && (i == 0 || b[i - 1] == b'\n') {
            let bit = b[i..]
                .iter()
                .position(|c| *c == b'\n')
                .map_or(b.len(), |n| i + n);
            if betik[i..bit].trim().eq_ignore_ascii_case("GO") {
                ekle(&mut l, betik, bas, i);
                i = (bit + 1).min(b.len());
                bas = i;
                continue;
            }
        }
        match (acik, b[i]) {
            (Some(b'*'), b'*') if b.get(i + 1) == Some(&b'/') => {
                acik = None;
                i += 1;
            }
            (Some(b'*'), _) => {}
            (Some(k), c) if c == k => acik = None,
            (Some(_), _) => {}
            (None, c @ (b'\'' | b'"')) => acik = Some(c),
            (None, b'[') => acik = Some(b']'),
            (None, b'/') if b.get(i + 1) == Some(&b'*') => {
                acik = Some(b'*');
                i += 1;
            }
            (None, b'-') if b.get(i + 1) == Some(&b'-') => {
                while i + 1 < b.len() && b[i + 1] != b'\n' {
                    i += 1;
                }
            }
            _ => {}
        }
        i += 1;
    }
    ekle(&mut l, betik, bas, b.len());
    l
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn mysql_ayiricisi_ve_yorumlar() {
        let p = mysql(
            "-- ilk\nSELECT 'a;b';\n\nDELIMITER //\nCREATE PROCEDURE p()\nBEGIN\n SELECT 1;\n SELECT 2;\nEND //\nDELIMITER ;\nCALL p(); # son; not\n",
        );
        assert_eq!(p.len(), 3, "{p:?}");
        assert_eq!(p[0], (1, "-- ilk\nSELECT 'a;b'".into()));
        assert_eq!(p[1].0, 5);
        assert!(p[1].1.ends_with("END"));
        assert_eq!(p[2], (11, "CALL p()".into()));
        assert_eq!(mysql("SELECT 'it\\'s;', 5--1; SELECT `ş;ğ`").len(), 2);
        assert!(mysql("-- yalnız yorum\n/* b */ ;").is_empty());
        // Kapanmamış tırnak da taşmadan biter.
        assert_eq!(mysql("SELECT 'açık").len(), 1);
        assert_eq!(mysql("SELECT 'a\\").len(), 1);
    }
    #[test]
    fn sql_server_yiginlari() {
        let p = mssql(
            "CREATE TABLE a (x int);\nGO\n\nSELECT N'\nGO\n' AS [GO];\ngo\n-- GO\nSELECT 2 /*\nGO\n*/",
        );
        assert_eq!(p.len(), 3, "{p:?}");
        assert_eq!(p[1].0, 4);
        assert_eq!(p[2].0, 8);
    }
}
