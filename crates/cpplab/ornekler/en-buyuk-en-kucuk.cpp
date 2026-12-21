#include <iostream>

int main() {
    int adet = 0;
    if (!(std::cin >> adet) || adet < 1 || adet > 100) {
        std::cout << "Önce 1 ile 100 arasında eleman sayısını gir.\n";
        return 1;
    }
    long long dizi[100];
    for (int i = 0; i < adet; ++i) {
        if (!(std::cin >> dizi[i])) {
            std::cout << "Eksik veya geçersiz sayı.\n";
            return 1;
        }
    }
    long long en_buyuk = dizi[0], en_kucuk = dizi[0];
    for (int i = 1; i < adet; ++i) {
        if (dizi[i] > en_buyuk) en_buyuk = dizi[i];
        if (dizi[i] < en_kucuk) en_kucuk = dizi[i];
    }
    std::cout << "En büyük: " << en_buyuk << "\n";
    std::cout << "En küçük: " << en_kucuk << "\n";
    return 0;
}
