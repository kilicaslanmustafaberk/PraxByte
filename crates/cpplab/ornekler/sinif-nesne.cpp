#include <iostream>
#include <string>
#include <utility>

class BankaHesabi {
public:
    explicit BankaHesabi(std::string sahip) : sahip_(std::move(sahip)) {}

    void yatir(int tutar) {
        bakiye_ += tutar;
        std::cout << sahip_ << " hesabına " << tutar << " TL yatırıldı.\n";
    }

    bool cek(int tutar) {
        if (tutar > bakiye_) {
            std::cout << "Yetersiz bakiye: " << tutar << " TL çekilemedi.\n";
            return false;
        }
        bakiye_ -= tutar;
        std::cout << tutar << " TL çekildi.\n";
        return true;
    }

    int bakiye() const { return bakiye_; }

private:
    std::string sahip_;
    int bakiye_ = 0;
};

int main() {
    BankaHesabi hesap("Ayşe");
    hesap.yatir(250);
    hesap.cek(100);
    hesap.cek(500);
    std::cout << "Son bakiye: " << hesap.bakiye() << " TL\n";
    return 0;
}
