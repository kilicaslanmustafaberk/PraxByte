//! Sabit, incelenmiş C++ örnekleri (0.7.3A).
//!
//! Güvenlik kabulü tamamlanana kadar öğrenci kodu çalıştırılmaz (kullanıcı kararı,
//! 20.12.2026). Bu aşamada masaüstü uygulaması yalnız aşağıdaki kaynaklarla birebir aynı metni
//! derler; başka her kaynak `kapali` hatasıyla reddedilir. Örnekler zararsızdır: dosya, ağ,
//! süreç veya sistem çağrısı yapmaz. Sonsuz döngü örneği yalnız iptal ve süre sınırı sınaması
//! içindir.

/// (ad, kaynak) çiftleri.
pub const ORNEKLER: &[(&str, &str)] = &[
    ("merhaba", MERHABA),
    ("derleme-hatasi", DERLEME_HATASI),
    ("sonsuz-dongu", SONSUZ_DONGU),
];

/// Standart girdiden bir satır okur ve selamlar.
pub const MERHABA: &str = r#"#include <iostream>
#include <string>
int main() {
    std::string ad;
    std::getline(std::cin, ad);
    std::cout << "Merhaba " << ad << "\n";
    return 0;
}
"#;

/// Bilerek derlenmeyen örnek (tanımsız ad); Türkçe harfler UTF-16 sütununu sınar.
pub const DERLEME_HATASI: &str = "int main() {\n    int çğü = 1; return yok;\n}\n";

/// İptal ve süre sınırı sınaması için sonsuz döngü.
pub const SONSUZ_DONGU: &str = r#"int main() {
    volatile unsigned long long n = 0;
    for (;;) { n = n + 1; }
}
"#;

/// Kaynak sabit örneklerden biriyle birebir aynı mı (satır sonları dahil).
pub fn izinli(kaynak: &str) -> bool {
    ORNEKLER.iter().any(|(_, k)| *k == kaynak)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn yalniz_birebir_ayni_kaynak_izinlidir() {
        assert!(izinli(MERHABA));
        assert!(!izinli(&MERHABA.replace("Merhaba", "Selam")));
        assert!(!izinli(&MERHABA.replace('\n', "\r\n")));
        assert!(!izinli(""));
    }
}
