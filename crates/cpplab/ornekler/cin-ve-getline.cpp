#include <iostream>
#include <string>

int main() {
    int numara = 0;
    if (!(std::cin >> numara)) {
        std::cout << "Önce bir sayı gir.\n";
        return 1;
    }
    // >> sayıyı aldı, ama satır sonunu girdide bıraktı. getline yalnız o kalanı okur.
    std::string kalan;
    std::getline(std::cin, kalan);
    std::cout << "Sayıdan kalan: [" << kalan << "]\n";

    std::string adSoyad;
    if (!std::getline(std::cin, adSoyad) || adSoyad.empty()) {
        std::cout << "Ad satırı eksik.\n";
        return 1;
    }
    std::cout << "getline ile: [" << adSoyad << "]\n";

    // >> boşlukta durur: aynı biçimde yazılmış bir addan yalnız ilk sözcüğü alır.
    std::string ilkSozcuk;
    if (std::cin >> ilkSozcuk) {
        std::cout << ">> ile: [" << ilkSozcuk << "]\n";
    }
    std::cout << "Numara: " << numara << "\n";
    return 0;
}
