#include <iostream>

int main() {
    int para = 0;
    if (!(std::cin >> para) || para < -1000000 || para > 1000000) {
        std::cout << "Bir milyondan küçük bir tam sayı gir.\n";
        return 1;
    }
    std::cout << "Başta: " << para << "\n";
    para = para + 50;
    std::cout << "50 eklenince: " << para << "\n";
    para = para * 2;
    std::cout << "İkiye katlanınca: " << para << "\n";
    int yedek = para;
    para = 0;
    std::cout << "Şimdi: " << para << ", yedekte: " << yedek << "\n";
    return 0;
}
