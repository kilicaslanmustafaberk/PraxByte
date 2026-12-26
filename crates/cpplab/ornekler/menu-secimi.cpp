#include <iostream>

int main() {
    int secim = 0;
    std::cout << "1) Çay  2) Kahve  3) Su\n";
    if (!(std::cin >> secim)) {
        std::cout << "Bir sayı gir.\n";
        return 1;
    }
    switch (secim) {
        case 1:
        case 2:
            std::cout << "Sıcak içecek: ikincisi yarı fiyatına.\n";
            break;
        case 3:
            std::cout << "Su: 10 TL\n";
            break;
        default:
            std::cout << "Menüde böyle bir seçenek yok.\n";
    }
    std::cout << "İyi günler.\n";
    return 0;
}
