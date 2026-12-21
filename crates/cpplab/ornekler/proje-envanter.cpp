// Laboratuvar tek dosya çalıştırır. Gerçek projede üç dosyaya ayrılır:
// envanter.h (sınıf bildirimleri), envanter.cpp (üye fonksiyonlar), main.cpp (komutlar).
#include <iostream>
#include <map>
#include <memory>
#include <sstream>
#include <stdexcept>
#include <string>
#include <utility>

// ---------------------------------------------------------------- envanter.h
class StokHatasi : public std::runtime_error {
public:
    using std::runtime_error::runtime_error;
};

class Urun {
public:
    explicit Urun(std::string ad) : ad_(std::move(ad)) {}
    const std::string& ad() const { return ad_; }
    long long adet() const { return adet_; }
    void ekle(long long miktar);
    void cikar(long long miktar);

private:
    std::string ad_;
    long long adet_ = 0;
};

class Envanter {
public:
    void ekle(const std::string& ad, long long miktar);
    long long cikar(const std::string& ad, long long miktar);
    const Urun* bul(const std::string& ad) const;
    void rapor(std::ostream& cikis) const;

private:
    // Ürünler sahipliği tek olan akıllı pointer'larla tutulur; map silinince hepsi serbest kalır.
    std::map<std::string, std::unique_ptr<Urun>> urunler_;
};

// -------------------------------------------------------------- envanter.cpp
const long long EN_COK_MIKTAR = 100000;
const long long EN_COK_STOK = 1000000;

void Urun::ekle(long long miktar) {
    if (adet_ + miktar > EN_COK_STOK) {
        throw StokHatasi(ad_ + " için stok üst sınırı aşılır");
    }
    adet_ += miktar;
}

void Urun::cikar(long long miktar) {
    if (miktar > adet_) {
        throw StokHatasi(ad_ + " için stok yetersiz (" + std::to_string(adet_) + " var, " +
                         std::to_string(miktar) + " istendi)");
    }
    adet_ -= miktar;
}

void Envanter::ekle(const std::string& ad, long long miktar) {
    auto& yer = urunler_[ad];
    if (!yer) yer = std::make_unique<Urun>(ad);
    yer->ekle(miktar);
}

long long Envanter::cikar(const std::string& ad, long long miktar) {
    auto it = urunler_.find(ad);
    if (it == urunler_.end()) throw StokHatasi(ad + " envanterde yok");
    it->second->cikar(miktar);
    return it->second->adet();
}

const Urun* Envanter::bul(const std::string& ad) const {
    auto it = urunler_.find(ad);
    return it == urunler_.end() ? nullptr : it->second.get();
}

void Envanter::rapor(std::ostream& cikis) const {
    long long toplam = 0;
    cikis << "Rapor:\n";
    for (const auto& [ad, urun] : urunler_) {
        cikis << ad << ": " << urun->adet() << '\n';
        toplam += urun->adet();
    }
    cikis << "Toplam ürün çeşidi: " << urunler_.size() << ", toplam adet: " << toplam << '\n';
}

// ------------------------------------------------------------------ main.cpp
// Miktar yalnız rakamlardan oluşmalı ve 1 ile EN_COK_MIKTAR arasında olmalı.
long long miktarOku(const std::string& metin) {
    if (metin.empty() || metin.size() > 6) throw std::invalid_argument("geçersiz miktar");
    for (char c : metin) {
        if (c < '0' || c > '9') throw std::invalid_argument("geçersiz miktar");
    }
    long long m = std::stoll(metin);
    if (m < 1 || m > EN_COK_MIKTAR) throw std::invalid_argument("geçersiz miktar");
    return m;
}

int main() {
    Envanter envanter;
    std::string satir;
    int sayac = 0;
    while (sayac < 200 && std::getline(std::cin, satir)) {
        ++sayac;
        std::istringstream parca(satir);
        std::string komut, ad, miktar;
        parca >> komut >> ad >> miktar;
        if (komut.empty()) continue;
        if (komut != "rapor" && ad.empty()) {
            std::cout << "Hata: ürün adı eksik\n";
            continue;
        }
        try {
            if (komut == "ekle") {
                envanter.ekle(ad, miktarOku(miktar));
                std::cout << "Eklendi: " << ad << " (" << miktar << ")\n";
            } else if (komut == "cikar") {
                long long kalan = envanter.cikar(ad, miktarOku(miktar));
                std::cout << "Çıkarıldı: " << ad << " (" << miktar << "), kalan " << kalan << '\n';
            } else if (komut == "ara") {
                const Urun* u = envanter.bul(ad);
                if (u) {
                    std::cout << u->ad() << ": " << u->adet() << '\n';
                } else {
                    std::cout << "Bulunamadı: " << ad << '\n';
                }
            } else if (komut == "rapor") {
                envanter.rapor(std::cout);
            } else {
                std::cout << "Hata: bilinmeyen komut: " << komut << '\n';
            }
        } catch (const StokHatasi& e) {
            std::cout << "Hata: " << e.what() << '\n';
        } catch (const std::invalid_argument& e) {
            std::cout << "Hata: " << ad << " için " << e.what() << '\n';
        }
    }
    return 0;
}
