#include <iostream>
#include <string>

int main() {
    const int tur_sayisi = 4;
    const std::string turler[tur_sayisi] = {"market", "ulaşım", "fatura", "diğer"};
    long long toplamlar[tur_sayisi] = {};  // Hepsi 0 ile başlar.

    std::string tur;
    long long tutar = 0;
    for (int kayit = 0; kayit < 100 && std::cin >> tur >> tutar; ++kayit) {
        if (tutar < 1 || tutar > 1000000) {
            std::cout << "Geçersiz tutar atlandı: " << tur << "\n";
            continue;
        }
        int yer = tur_sayisi - 1;  // Listede yoksa "diğer" sayılır.
        for (int i = 0; i < tur_sayisi; ++i) {
            if (turler[i] == tur) yer = i;
        }
        toplamlar[yer] += tutar;
    }

    long long genel = 0;
    int en_cok = 0;
    for (int i = 0; i < tur_sayisi; ++i) {
        std::cout << turler[i] << ": " << toplamlar[i] << " TL\n";
        genel += toplamlar[i];
        if (toplamlar[i] > toplamlar[en_cok]) en_cok = i;
    }
    std::cout << "Toplam: " << genel << " TL\n";
    if (genel > 0) std::cout << "En çok harcanan: " << turler[en_cok] << "\n";
    return 0;
}
