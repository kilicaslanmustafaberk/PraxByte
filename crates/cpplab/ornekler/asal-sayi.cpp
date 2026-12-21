#include <iostream>

int main() {
    long long n = 0;
    if (!(std::cin >> n) || n < 0 || n > 1000000000000LL) {
        std::cout << "0 ile 10^12 arasında bir sayı gir.\n";
        return 1;
    }
    bool asal = n >= 2;
    // Bölen aramak için karekökü aşmamak yeter.
    for (long long i = 2; i <= n / i; ++i) {
        if (n % i == 0) {
            asal = false;
            break;
        }
    }
    std::cout << n << (asal ? " asal sayıdır.\n" : " asal sayı değildir.\n");
    return 0;
}
