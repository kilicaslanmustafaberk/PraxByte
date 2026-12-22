#include <iostream>

// Aranan değeri gösteren pointer'ı, bulunamazsa nullptr döndürür.
int* bul(int* dizi, int adet, int aranan) {
    for (int i = 0; i < adet; ++i) {
        if (dizi[i] == aranan) {
            return &dizi[i];
        }
    }
    return nullptr;
}

int main() {
    int stok = 10;
    int* p = &stok;  // p, stok değişkeninin adresini tutar.
    std::cout << "*p = " << *p << "\n";
    *p = 25;  // Adresteki değer değişir; stok da değişmiş olur.
    std::cout << "stok = " << stok << "\n";

    int raflar[] = {40, 15, 60};
    int aranan = 0;
    if (!(std::cin >> aranan)) {
        std::cout << "Aranacak sayıyı gir.\n";
        return 1;
    }
    int* yer = bul(raflar, 3, aranan);
    if (yer == nullptr) {
        std::cout << aranan << " bulunamadı.\n";
        return 0;
    }
    std::cout << aranan << " bulundu, sırası " << yer - raflar << "\n";
    *yer = 0;
    std::cout << "Raflar: " << raflar[0] << ' ' << raflar[1] << ' ' << raflar[2] << "\n";
    return 0;
}
