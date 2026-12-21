#include <iostream>

// Referans parametre, çağıranın değişkeninin kendisidir; kopya değildir.
void degistir(int& x, int& y) {
    int gecici = x;
    x = y;
    y = gecici;
}

int main() {
    int a = 0, b = 0;
    if (!(std::cin >> a >> b)) {
        std::cout << "Lütfen iki tam sayı gir.\n";
        return 1;
    }
    std::cout << "Önce: a = " << a << ", b = " << b << "\n";
    degistir(a, b);
    std::cout << "Sonra: a = " << a << ", b = " << b << "\n";
    return 0;
}
