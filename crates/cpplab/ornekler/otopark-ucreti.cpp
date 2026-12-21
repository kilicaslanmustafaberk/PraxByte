#include <iostream>

int main() {
    int dakika = 0;
    if (!(std::cin >> dakika) || dakika < 1 || dakika > 1440) {
        std::cout << "Süre 1 ile 1440 dakika arasında olmalı.\n";
        return 1;
    }
    int saat = (dakika + 59) / 60;  // Başlayan her saat tam sayılır.
    int ucret = 40 + (saat - 1) * 25;
    if (ucret > 300) {
        ucret = 300;  // Günlük en yüksek ücret
    }
    std::cout << "Süre: " << dakika << " dk (" << saat << " saat)\n";
    std::cout << "Ücret: " << ucret << " TL\n";
    return 0;
}
