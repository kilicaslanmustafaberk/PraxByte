#include <iostream>

int main() {
    int vize = 0, final = 0;
    if (!(std::cin >> vize >> final) || vize < 0 || vize > 100 || final < 0 || final > 100) {
        std::cout << "Vize ve final 0 ile 100 arasında olmalı.\n";
        return 1;
    }
    // Ondalık yuvarlama hatası olmasın diye önce onda bir birimle hesaplanır.
    int onda = vize * 4 + final * 6;
    std::cout << "Ortalama: " << onda / 10 << "." << onda % 10 << "\n";
    if (onda >= 500 && final >= 50) {
        std::cout << "Durum: Geçti\n";
    } else {
        std::cout << "Durum: Kaldı (ortalama ve final en az 50 olmalı)\n";
    }
    return 0;
}
