#include <iostream>

long long kare(long long x) {
    return x * x;
}

long long kup(long long x) {
    return x * kare(x);
}

int main() {
    long long n = 0;
    if (!(std::cin >> n) || n < -100000 || n > 100000) {
        std::cout << "-100000 ile 100000 arasında bir sayı gir.\n";
        return 1;
    }
    std::cout << n << " sayısının karesi: " << kare(n) << "\n";
    std::cout << n << " sayısının küpü: " << kup(n) << "\n";
    return 0;
}
