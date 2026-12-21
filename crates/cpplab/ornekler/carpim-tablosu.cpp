#include <iostream>

int main() {
    int n = 0;
    if (!(std::cin >> n) || n < 1 || n > 12) {
        std::cout << "1 ile 12 arasında bir sayı gir.\n";
        return 1;
    }
    for (int i = 1; i <= 10; ++i) {
        std::cout << n << " x " << i << " = " << n * i << "\n";
    }
    return 0;
}
