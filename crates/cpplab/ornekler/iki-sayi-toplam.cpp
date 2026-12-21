#include <iostream>

int main() {
    long long a = 0, b = 0;
    if (!(std::cin >> a >> b)) {
        std::cout << "Lütfen iki tam sayı gir.\n";
        return 1;
    }
    // Çok büyük sayılarda toplam taşmasın diye girdi sınırlanır.
    const long long sinir = 1000000000000LL;
    if (a < -sinir || a > sinir || b < -sinir || b > sinir) {
        std::cout << "Sayılar -10^12 ile 10^12 arasında olmalı.\n";
        return 1;
    }
    std::cout << "Toplam: " << a + b << "\n";
    return 0;
}
