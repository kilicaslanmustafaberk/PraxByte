#include <deque>
#include <iostream>
#include <string>

int main() {
    std::deque<std::string> sira;
    std::string komut, ad;
    while (std::cin >> komut) {
        if (komut == "gel" && std::cin >> ad) {
            sira.push_back(ad);
        } else if (komut == "acil" && std::cin >> ad) {
            sira.push_front(ad);
        } else if (komut == "cagir") {
            if (sira.empty()) {
                std::cout << "Bekleyen yok\n";
            } else {
                std::cout << "Sıradaki: " << sira.front() << "\n";
                sira.pop_front();
            }
        } else {
            std::cout << "Komutlar: gel AD, acil AD, cagir\n";
            return 1;
        }
    }
    std::cout << "Bekleyen: " << sira.size() << "\n";
    return 0;
}
