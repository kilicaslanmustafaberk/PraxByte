#include <iostream>

int main() {
    int a = 0, b = 0, c = 0;
    if (!(std::cin >> a >> b >> c) || a < 0 || b < 0 || c < 0 || a > 100 || b > 100 || c > 100) {
        std::cout << "0 ile 100 arasında üç not gir.\n";
        return 1;
    }
    std::cout << "a + b + c / 3   = " << a + b + c / 3 << "\n";
    std::cout << "(a + b + c) / 3 = " << (a + b + c) / 3 << "\n";
    // Ondalık sonuç için bölenlerden biri double olmalı.
    std::cout << "(a + b + c) / 3.0 = " << (a + b + c) / 3.0 << "\n";
    return 0;
}
