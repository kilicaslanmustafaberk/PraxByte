#include <iostream>

int main() {
    int n = 0;
    if (!(std::cin >> n) || n < 0) {
        std::cout << "Negatif olmayan bir tam sayı gir.\n";
        return 1;
    }
    if (n > 20) {
        std::cout << "En fazla 20 girilebilir; 21! 64 bitlik sayıya sığmaz.\n";
        return 1;
    }
    unsigned long long sonuc = 1;
    for (int i = 2; i <= n; ++i) {
        sonuc *= static_cast<unsigned long long>(i);
    }
    std::cout << n << "! = " << sonuc << "\n";
    return 0;
}
