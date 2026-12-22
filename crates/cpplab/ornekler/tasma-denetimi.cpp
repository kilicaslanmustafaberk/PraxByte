#include <iostream>
#include <limits>

int main() {
    int a = 0, b = 0;
    if (!(std::cin >> a >> b)) {
        std::cout << "int sınırları içinde iki tam sayı gir.\n";
        return 1;
    }
    const int en_buyuk = std::numeric_limits<int>::max();
    const int en_kucuk = std::numeric_limits<int>::min();
    std::cout << "int aralığı: " << en_kucuk << " ile " << en_buyuk << "\n";

    // Önce denetlenir, sonra toplanır. "a + b > en_buyuk" yazılsaydı taşma zaten olmuş olurdu.
    bool tasar = (b > 0 && a > en_buyuk - b) || (b < 0 && a < en_kucuk - b);
    if (tasar) {
        std::cout << "Toplam int türüne sığmaz.\n";
    } else {
        std::cout << "int ile toplam: " << a + b << "\n";
    }
    std::cout << "long long ile toplam: " << static_cast<long long>(a) + b << "\n";
    return 0;
}
