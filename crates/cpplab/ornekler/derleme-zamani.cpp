#include <array>
#include <iostream>

constexpr std::array<int, 11> karelerTablosu() {
    std::array<int, 11> t{};
    for (int i = 0; i <= 10; ++i) t[i] = i * i;
    return t;
}

constexpr auto KARELER = karelerTablosu();
static_assert(KARELER[7] == 49);

int main() {
    int n = 0;
    if (!(std::cin >> n) || n < 0 || n > 10) {
        std::cout << "0 ile 10 arasında bir sayı gir.\n";
        return 1;
    }
    std::cout << n << " x " << n << " = " << KARELER[n] << "\n";
    return 0;
}
