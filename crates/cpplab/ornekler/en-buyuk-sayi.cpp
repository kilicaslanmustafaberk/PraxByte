#include <iostream>

int main() {
    long long a = 0, b = 0, c = 0;
    if (!(std::cin >> a >> b >> c)) {
        std::cout << "Lütfen üç tam sayı gir.\n";
        return 1;
    }
    long long en_buyuk = a;
    if (b > en_buyuk) {
        en_buyuk = b;
    }
    if (c > en_buyuk) {
        en_buyuk = c;
    }
    std::cout << "En büyük sayı: " << en_buyuk << "\n";
    return 0;
}
