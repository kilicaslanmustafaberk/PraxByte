#include <iostream>

int main() {
    long long a = 0, b = 0;
    if (!(std::cin >> a >> b)) {
        std::cout << "Lütfen iki tam sayı gir.\n";
        return 1;
    }
    // Çarpım taşmasın diye sayılar bir milyonla sınırlanır.
    if (a < -1000000 || a > 1000000 || b < -1000000 || b > 1000000) {
        std::cout << "Sayılar -1000000 ile 1000000 arasında olmalı.\n";
        return 1;
    }
    std::cout << a << " + " << b << " = " << a + b << "\n";
    std::cout << a << " - " << b << " = " << a - b << "\n";
    std::cout << a << " * " << b << " = " << a * b << "\n";
    if (b == 0) {
        std::cout << "Sıfıra bölme tanımsızdır.\n";
    } else {
        std::cout << a << " / " << b << " = " << a / b << " (kalan " << a % b << ")\n";
    }
    return 0;
}
