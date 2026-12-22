#include <iostream>
#include <string>
#include <utility>

class BankaHesabi {
public:
    explicit BankaHesabi(std::string sahip) : sahip_(std::move(sahip)) {}

    bool yatir(int tutar) {
        if (tutar <= 0) return false;  // Eksi tutar bakiyeyi gizlice azaltırdı.
        bakiye_ += tutar;
        std::cout << sahip_ << " hesabına " << tutar << " TL yatırıldı.\n";
        return true;
    }

    bool cek(int tutar) {
        if (tutar <= 0 || tutar > bakiye_) {
            std::cout << "Çekilemedi: " << tutar << " TL (bakiye " << bakiye_ << " TL).\n";
            return false;
        }
        bakiye_ -= tutar;
        std::cout << tutar << " TL çekildi.\n";
        return true;
    }

    long long bakiye() const { return bakiye_; }

private:
    std::string sahip_;
    long long bakiye_ = 0;
};

int main() {
    BankaHesabi hesap("Ayşe");
    hesap.yatir(250);
    hesap.cek(100);
    hesap.cek(500);
    std::cout << "Son bakiye: " << hesap.bakiye() << " TL\n";
    return 0;
}
