#include <compare>
#include <iostream>

struct Surum {
    int ana = 0;
    int ara = 0;
    int yama = 0;
    // Alanları yazıldıkları sırayla karşılaştırır; <, >, <=, >=, == ve != hazır olur.
    auto operator<=>(const Surum&) const = default;
};

int main() {
    Surum a, b;
    if (!(std::cin >> a.ana >> a.ara >> a.yama >> b.ana >> b.ara >> b.yama)) {
        std::cout << "İki sürüm için üçer sayı gir.\n";
        return 1;
    }
    if (a < b) {
        std::cout << "İkinci sürüm daha yeni.\n";
    } else if (a == b) {
        std::cout << "Sürümler aynı.\n";
    } else {
        std::cout << "Birinci sürüm daha yeni.\n";
    }
    return 0;
}
