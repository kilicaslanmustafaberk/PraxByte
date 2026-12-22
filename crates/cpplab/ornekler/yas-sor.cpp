#include <iostream>

int main() {
    int yas = 0;
    std::cout << "Yaşınızı giriniz: ";
    if (!(std::cin >> yas)) {
        std::cout << "Lütfen bir sayı yaz.\n";
        return 1;
    }
    std::cout << "Yaşınız: " << yas << "\n";
    return 0;
}
