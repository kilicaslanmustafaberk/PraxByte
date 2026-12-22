#include <iomanip>
#include <iostream>

int main() {
    int elma = 0, kisi = 0;
    if (!(std::cin >> elma >> kisi) || elma < 0 || elma > 100000 || kisi < 1 || kisi > 100000) {
        std::cout << "Elma 0-100000, kişi 1-100000 arasında olmalı.\n";
        return 1;
    }
    std::cout << "Kişi başı tam elma: " << elma / kisi << "\n";
    std::cout << "Artan elma: " << elma % kisi << "\n";

    double yanlis = elma / kisi;  // Önce tamsayı bölmesi yapılır, küsurat orada kaybolur.
    double dogru = static_cast<double>(elma) / kisi;
    std::cout << std::fixed << std::setprecision(2);
    std::cout << "Geç dönüşüm: " << yanlis << "\n";
    std::cout << "Bölmeden önce dönüşüm: " << dogru << "\n";
    return 0;
}
