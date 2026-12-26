#include <iostream>
#include <vector>

int main() {
    constexpr int KOVA = 5;
    std::vector<int> tablo[KOVA];
    int aranan = 0;
    if (!(std::cin >> aranan) || aranan < 0) {
        std::cout << "Önce aranan sayıyı, sonra listeyi gir; eksi sayı kullanma.\n";
        return 1;
    }
    int x = 0;
    for (int adet = 0; adet < 100 && std::cin >> x; ++adet) {
        if (x < 0) {
            std::cout << "Eksi sayı kullanma.\n";
            return 1;
        }
        tablo[x % KOVA].push_back(x);
    }
    for (int k = 0; k < KOVA; ++k) {
        std::cout << k << ":";
        for (int y : tablo[k]) std::cout << " " << y;
        std::cout << "\n";
    }
    int bakilan = 0;
    bool var = false;
    for (int y : tablo[aranan % KOVA]) {
        ++bakilan;
        if (y == aranan) {
            var = true;
            break;
        }
    }
    std::cout << aranan << (var ? " bulundu, " : " yok, ") << bakilan << " karşılaştırma\n";
    return 0;
}
