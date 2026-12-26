#include <iostream>
#include <ranges>
#include <vector>

int main() {
    std::vector<int> v;
    for (int x = 0; v.size() < 100 && std::cin >> x;) {
        if (x < -10000 || x > 10000) {
            std::cout << "Sayılar -10000 ile 10000 arasında olmalı.\n";
            return 1;
        }
        v.push_back(x);
    }
    auto sonuc = v | std::views::filter([](int x) { return x % 2 == 0; })
                   | std::views::transform([](int x) { return x * x; })
                   | std::views::take(3);
    std::cout << "Sonuç:";
    for (int x : sonuc) std::cout << " " << x;
    std::cout << "\n";
    return 0;
}
