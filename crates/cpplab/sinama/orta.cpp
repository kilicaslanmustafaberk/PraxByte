// PraxByte 0.7.2C ölçüm programı (orta): sınıf, kalıtım, STL, lambda, istisna, akıllı pointer.
// Çıktısı sabittir.
#include <algorithm>
#include <iostream>
#include <memory>
#include <stdexcept>
#include <string>
#include <vector>

class Hesap {
public:
    explicit Hesap(std::string ad) : ad_(std::move(ad)) {}
    virtual ~Hesap() = default;
    virtual double faiz() const { return 0.0; }
    void yatir(double m) {
        if (m <= 0) throw std::invalid_argument("tutar");
        bakiye_ += m;
    }
    double bakiye() const { return bakiye_; }
    const std::string& ad() const { return ad_; }

private:
    std::string ad_;
    double bakiye_ = 0;
};

class Birikim : public Hesap {
public:
    using Hesap::Hesap;
    double faiz() const override { return bakiye() * 0.1; }
};

int main() {
    std::vector<std::unique_ptr<Hesap>> h;
    h.push_back(std::make_unique<Hesap>("Ayşe"));
    h.push_back(std::make_unique<Birikim>("Çağrı"));
    for (auto& x : h) x->yatir(100);
    try {
        h[0]->yatir(-1);
    } catch (const std::invalid_argument& e) {
        std::cout << "hata: " << e.what() << '\n';
    }
    std::sort(h.begin(), h.end(), [](const auto& a, const auto& b) { return a->faiz() > b->faiz(); });
    for (const auto& x : h) std::cout << x->ad() << ' ' << x->bakiye() + x->faiz() << '\n';
}
