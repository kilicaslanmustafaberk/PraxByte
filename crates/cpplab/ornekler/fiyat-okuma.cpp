#include <iostream>
#include <string>

int main() {
    std::string metin;
    std::cin >> metin;
    std::size_t nokta = metin.find('.');
    // Noktadan sonra tam iki basamak beklenir: "12.50"
    if (nokta == std::string::npos || nokta == 0 || nokta > 6 || metin.size() != nokta + 3) {
        std::cout << "Fiyatı 12.50 biçiminde yaz (en çok 6 basamak lira).\n";
        return 1;
    }
    int kurus = 0;
    for (std::size_t i = 0; i < metin.size(); ++i) {
        if (i == nokta) continue;
        if (metin[i] < '0' || metin[i] > '9') {
            std::cout << "Fiyatta yalnız rakam ve nokta olabilir.\n";
            return 1;
        }
        kurus = kurus * 10 + (metin[i] - '0');
    }
    std::cout << metin << " TL = " << kurus << " kuruş\n";
    return 0;
}
