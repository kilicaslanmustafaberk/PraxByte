#include <iostream>
#include <string>
#include <variant>

using Deger = std::variant<int, std::string>;

Deger coz(const std::string& s) {
    if (s.empty() || s.size() > 6) return s;
    int n = 0;
    for (char c : s) {
        if (c < '0' || c > '9') return s;
        n = n * 10 + (c - '0');
    }
    return n;
}

int main() {
    std::string ad, yazi;
    while (std::cin >> ad >> yazi) {
        Deger d = coz(yazi);
        std::cout << ad << " -> ";
        if (std::holds_alternative<int>(d)) {
            std::cout << "sayı, iki katı " << std::get<int>(d) * 2 << "\n";
        } else {
            std::cout << "metin, uzunluğu " << std::get<std::string>(d).size() << "\n";
        }
    }
    return 0;
}
