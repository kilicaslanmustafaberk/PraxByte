#include <iostream>

int main() {
    int n = 0;
    if (!(std::cin >> n) || n < 1 || n > 20) {
        std::cout << "1 ile 20 arasında bir yükseklik gir.\n";
        return 1;
    }
    for (int satir = 1; satir <= n; ++satir) {
        for (int i = 0; i < n - satir; ++i) {
            std::cout << ' ';
        }
        for (int i = 0; i < 2 * satir - 1; ++i) {
            std::cout << '*';
        }
        std::cout << "\n";
    }
    return 0;
}
