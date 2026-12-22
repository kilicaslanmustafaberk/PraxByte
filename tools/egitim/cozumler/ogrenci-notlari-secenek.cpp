// Öğrenci notları: örnek çözümden bağımsız yazılmış doğru çözüm (0.7.11A). Hata iletilerini
// std::cerr'e yazar; görev bu iletilerin yerini belirtmez.
#include <algorithm>
#include <iomanip>
#include <iostream>
#include <sstream>
#include <string>
#include <tuple>
#include <vector>

using Kayit = std::tuple<std::string, int, int>;
using Liste = std::vector<Kayit>;

static bool aralikta(int x) { return x == std::clamp(x, 0, 100); }

static std::string harf(int onda) {
    const std::vector<std::pair<int, std::string>> esik{{850, "A"}, {700, "B"}, {550, "C"}, {450, "D"}};
    for (const auto& [e, h] : esik)
        if (onda >= e) return h;
    return "F";
}

static void onluk(std::ostream& o, int onda) { o << onda / 10 << '.' << onda % 10; }

static void kaydet(std::ostream& o, const Liste& l) {
    o << "PRAXBYTE-NOT 1\n" << l.size() << "\n";
    for (const auto& [ad, v, f] : l) o << ad << " " << v << " " << f << "\n";
}

static int yukle(std::istream& i, Liste& hedef) {
    std::string satir;
    std::getline(i, satir);
    std::size_t n = 0;
    if (satir != "PRAXBYTE-NOT 1" || !(i >> n) || n > 100) return 1;
    Liste yeni(n);
    int sira = 0;
    for (auto& [ad, v, f] : yeni) {
        ++sira;
        if (!(i >> ad >> v >> f && aralikta(v) && aralikta(f))) return sira;
    }
    hedef = std::move(yeni);
    return 0;
}

int main() {
    int n = 0;
    std::cin >> n;
    if (!std::cin || n < 1 || n > 100) {
        std::cerr << "Öğrenci sayısı 1-100 arasında bir sayı olmalı.\n";
        return 1;
    }
    Liste l;
    for (int i = 1; i <= n; i++) {
        std::string ad;
        int v, f;
        if (!(std::cin >> ad >> v >> f)) {
            std::cout << i << ". öğrenci okunamadı." << std::endl;
            return 1;
        }
        if (aralikta(v) && aralikta(f))
            l.emplace_back(ad, v, f);
        else
            std::cout << ad << ": notlar 0 ile 100 arasında olmalı, kayıt atlandı." << std::endl;
    }
    if (l.empty()) {
        std::cout << "Geçerli öğrenci yok." << std::endl;
        return 1;
    }
    long toplam = 0;
    std::ostringstream rapor;
    for (const auto& [ad, v, f] : l) {
        const int onda = (v * 40 + f * 60) / 10;
        toplam += onda;
        rapor << ad << ": ortalama ";
        onluk(rapor, onda);
        rapor << ", harf " << harf(onda) << "\n";
    }
    const long adet = static_cast<long>(l.size());
    long ort = toplam / adet;
    if (toplam % adet * 2 >= adet) ort++;
    rapor << "Sınıf ortalaması: ";
    onluk(rapor, static_cast<int>(ort));
    std::stringstream dosya;
    kaydet(dosya, l);
    Liste geri;
    const bool iyi = yukle(dosya, geri) == 0 && geri == l;
    rapor << "\nKayıt yazıldı: " << adet << " öğrenci\nGeri okundu: " << geri.size()
          << " öğrenci, veriler " << (iyi ? "aynı" : "farklı") << "\n";
    std::istringstream bozuk("PRAXBYTE-NOT 1\n3\nA 1 2\nB 300 5\nC 1 1\n");
    if (const int k = yukle(bozuk, geri))
        rapor << "Bozuk kayıt denemesi: kayıt " << k << " okunamadı; önceki " << geri.size()
              << " kayıt korunuyor\n";
    std::cout << rapor.str();
}
