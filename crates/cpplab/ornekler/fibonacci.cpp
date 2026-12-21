#include <iostream>

int main() {
    int n = 0;
    if (!(std::cin >> n) || n < 1 || n > 50) {
        std::cout << "1 ile 50 arasında bir terim sayısı gir.\n";
        return 1;
    }
    unsigned long long a = 0, b = 1;
    for (int i = 0; i < n; ++i) {
        std::cout << (i ? " " : "") << a;
        unsigned long long sonraki = a + b;
        a = b;
        b = sonraki;
    }
    std::cout << "\n";
    return 0;
}
