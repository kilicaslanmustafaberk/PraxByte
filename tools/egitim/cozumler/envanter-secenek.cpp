// Envanter: örnek çözümden bağımsız yazılmış doğru çözüm (0.7.11A). std::map ve istisna yerine
// sıralı vector ve dönüş değeri kullanır.
#include <algorithm>
#include <iostream>
#include <memory>
#include <numeric>
#include <sstream>
#include <string>
#include <vector>

struct Urun {
    std::string ad;
    int adet;
};

class Depo {
public:
    Urun* bul(const std::string& ad) {
        const auto y = yer(ad);
        return y != liste_.end() && (*y)->ad == ad ? y->get() : nullptr;
    }
    std::string ekle(const std::string& ad, int m) {
        Urun* u = bul(ad);
        if ((u ? u->adet : 0) + m > 1000000) return "Hata: " + ad + " için stok üst sınırı aşılır";
        if (u)
            u->adet += m;
        else
            liste_.insert(yer(ad), std::make_unique<Urun>(Urun{ad, m}));
        return "Eklendi: " + ad + " (" + std::to_string(m) + ")";
    }
    std::string cikar(const std::string& ad, int m) {
        Urun* u = bul(ad);
        if (!u) return "Hata: " + ad + " envanterde yok";
        if (u->adet < m)
            return "Hata: " + ad + " için stok yetersiz (" + std::to_string(u->adet) + " var, " +
                   std::to_string(m) + " istendi)";
        u->adet -= m;
        return "Çıkarıldı: " + ad + " (" + std::to_string(m) + "), kalan " + std::to_string(u->adet);
    }
    void rapor() const {
        std::cout << "Rapor:\n";
        for (const auto& u : liste_) std::cout << u->ad << ": " << u->adet << "\n";
        const long long t = std::accumulate(liste_.begin(), liste_.end(), 0LL,
                                            [](long long a, const auto& u) { return a + u->adet; });
        std::cout << "Toplam ürün çeşidi: " << liste_.size() << ", toplam adet: " << t << "\n";
    }

private:
    std::vector<std::unique_ptr<Urun>>::iterator yer(const std::string& ad) {
        return std::lower_bound(liste_.begin(), liste_.end(), ad,
                                [](const auto& u, const std::string& a) { return u->ad < a; });
    }
    std::vector<std::unique_ptr<Urun>> liste_;
};

static int miktar(const std::string& s) {
    if (s.empty() || s.size() > 6 || s.find_first_not_of("0123456789") != std::string::npos) return 0;
    const int m = std::stoi(s);
    return m <= 100000 ? m : 0;
}

int main() {
    Depo depo;
    std::string satir;
    for (int no = 0; no < 200 && std::getline(std::cin, satir); no++) {
        std::istringstream s(satir);
        std::vector<std::string> p;
        for (std::string x; s >> x;) p.push_back(x);
        if (p.empty()) continue;
        if (p[0] == "rapor") {
            depo.rapor();
            continue;
        }
        if (p.size() < 2) {
            std::cout << "Hata: ürün adı eksik\n";
            continue;
        }
        if (p[0] == "ara") {
            if (const Urun* u = depo.bul(p[1]))
                std::cout << u->ad << ": " << u->adet << "\n";
            else
                std::cout << "Bulunamadı: " << p[1] << "\n";
        } else if (p[0] != "ekle" && p[0] != "cikar") {
            std::cout << "Hata: bilinmeyen komut: " << p[0] << "\n";
        } else if (const int m = miktar(p.size() > 2 ? p[2] : ""); m == 0) {
            std::cout << "Hata: " << p[1] << " için geçersiz miktar\n";
        } else {
            std::cout << (p[0] == "ekle" ? depo.ekle(p[1], m) : depo.cikar(p[1], m)) << "\n";
        }
    }
}
