// Market fişi: örnek çözümden bağımsız yazılmış doğru çözüm (0.7.11A). Değerlendirmenin başka
// yapıdaki doğru programı reddetmediğini sınar; uygulamada gösterilmez.
#include <cctype>
#include <cstdio>
#include <iostream>
#include <optional>
#include <string>

class Fis {
public:
    void ekle(const std::string& ad, long long adet, long long birim) {
        const long long tutar = adet * birim;
        toplam_ += tutar;
        std::printf("%s x%lld = %s TL\n", ad.c_str(), adet, bicim(tutar).c_str());
    }
    void bitir() const {
        const long long indirim = toplam_ < 50000 ? 0 : yukari(toplam_, 10);
        const long long kalan = toplam_ - indirim;
        const long long kdv = yukari(kalan, 5);
        std::printf("Ara toplam: %s TL\nİndirim: %s TL\n", bicim(toplam_).c_str(), bicim(indirim).c_str());
        std::printf("KDV (%%20): %s TL\nGenel toplam: %s TL\n", bicim(kdv).c_str(), bicim(kalan + kdv).c_str());
    }

private:
    static long long yukari(long long pay, long long payda) { return (2 * pay + payda) / (2 * payda); }
    static std::string bicim(long long k) {
        char tampon[40];
        std::snprintf(tampon, sizeof tampon, "%lld.%02lld", k / 100, k % 100);
        return tampon;
    }
    long long toplam_ = 0;
};

static bool rakamMi(const std::string& s) {
    if (s.empty() || s.size() > 9) return false;
    for (unsigned char c : s)
        if (!std::isdigit(c)) return false;
    return true;
}

static std::optional<long long> kurus(const std::string& s) {
    const auto nokta = s.find('.');
    const std::string lira = s.substr(0, nokta);
    std::string kesir = nokta == std::string::npos ? "00" : s.substr(nokta + 1);
    if (!rakamMi(lira) || !rakamMi(kesir) || kesir.size() > 2) return std::nullopt;
    if (kesir.size() == 1) kesir += '0';
    const long long k = std::stoll(lira) * 100 + std::stoll(kesir);
    if (k == 0 || k > 10000000) return std::nullopt;
    return k;
}

int main() {
    int n;
    if (!(std::cin >> n)) {
        std::cerr << "Ürün sayısı bir tam sayı olmalı.\n";
        return 1;
    }
    if (!(1 <= n && n <= 50)) {
        std::puts("Ürün sayısı 1 ile 50 arasında olmalı.");
        return 1;
    }
    Fis fis;
    int sira = 1;
    std::string ad, adet, fiyat;
    while (sira <= n && std::cin >> ad >> adet >> fiyat) {
        ++sira;
        if (!rakamMi(adet) || std::stol(adet) < 1 || std::stol(adet) > 1000)
            std::printf("Geçersiz adet: %s\n", ad.c_str());
        else if (const auto k = kurus(fiyat))
            fis.ekle(ad, std::stol(adet), *k);
        else
            std::printf("Geçersiz fiyat: %s\n", ad.c_str());
    }
    if (sira <= n) std::printf("Eksik ürün satırı: %d. ürün okunamadı.\n", sira);
    fis.bitir();
}
