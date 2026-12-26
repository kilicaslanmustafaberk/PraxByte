#include <iostream>
#include <span>
#include <string_view>

int topla(std::span<const int> s) {
    int t = 0;
    for (int x : s) t += x;
    return t;
}

void yaz(std::string_view ad, std::span<const int> s) {
    std::cout << ad << " (" << s.size() << " gün): " << topla(s) << "\n";
}

int main() {
    int satis[7]{};
    for (int& x : satis) {
        if (!(std::cin >> x) || x < 0 || x > 1000000) {
            std::cout << "Yedi günün satışını eksi olmadan gir.\n";
            return 1;
        }
    }
    std::span<const int> hafta(satis);
    yaz("Hafta içi", hafta.first(5));
    yaz("Hafta sonu", hafta.last(2));
    yaz("Tümü", hafta);
    return 0;
}
