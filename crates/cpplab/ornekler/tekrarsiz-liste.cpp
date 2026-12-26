#include <iostream>
#include <set>
#include <string>

int main() {
    std::set<std::string> adlar;
    std::string ad;
    while (adlar.size() < 100 && std::cin >> ad) {
        if (!adlar.insert(ad).second) {
            std::cout << "Zaten var: " << ad << "\n";
        }
    }
    std::cout << adlar.size() << " farklı ad:";
    for (const std::string& a : adlar) std::cout << " " << a;
    std::cout << "\n";
    return 0;
}
