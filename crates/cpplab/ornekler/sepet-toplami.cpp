#include <iostream>

int main() {
    int satir_sayisi = 0;
    if (!(std::cin >> satir_sayisi) || satir_sayisi < 1 || satir_sayisi > 20) {
        std::cout << "Önce 1 ile 20 arasında satır sayısını gir.\n";
        return 1;
    }
    long long toplam = 0;
    for (int i = 1; i <= satir_sayisi; ++i) {
        int adet = 0, fiyat = 0;
        if (!(std::cin >> adet >> fiyat)) {
            std::cout << i << ". satır okunamadı.\n";
            break;
        }
        if (adet < 1 || adet > 1000 || fiyat < 1 || fiyat > 100000) {
            std::cout << i << ". satır geçersiz, atlandı.\n";
            continue;  // Yalnız bu satır atlanır; toplam bozulmaz.
        }
        int tutar = adet * fiyat;  // En çok 100 milyon; int'e sığar.
        toplam += tutar;
        std::cout << i << ". satır: " << tutar << " TL\n";
    }
    std::cout << "Toplam: " << toplam << " TL\n";
    return 0;
}
