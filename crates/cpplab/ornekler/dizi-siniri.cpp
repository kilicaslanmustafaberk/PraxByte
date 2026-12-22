#include <iostream>

int main() {
    const int adet = 5;
    const int notlar[adet] = {70, 85, 90, 65, 100};
    int sira = 0;
    if (!(std::cin >> sira)) {
        std::cout << "Bir sıra numarası gir.\n";
        return 1;
    }
    // C++ dizi sınırını kendisi denetlemez; sınır dışı erişim tanımsız davranıştır.
    if (sira < 1 || sira > adet) {
        std::cout << sira << ". öğrenci yok; 1 ile " << adet << " arasında bir sayı gir.\n";
        return 1;
    }
    std::cout << sira << ". öğrencinin notu: " << notlar[sira - 1] << "\n";
    return 0;
}
