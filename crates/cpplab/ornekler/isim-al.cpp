#include <iostream>
#include <string>

int main() {
    std::cout << "Adınızı giriniz: ";
    std::string ad;
    std::getline(std::cin, ad);
    if (ad.empty()) {
        std::cout << "\nİsim girilmedi.\n";
        return 0;
    }
    std::cout << "\nMerhaba, " << ad << "! Hoş geldin.\n";
    return 0;
}
