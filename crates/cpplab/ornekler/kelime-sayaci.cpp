#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, int> sayac;
    std::string kelime;
    int toplam = 0;
    while (toplam < 1000 && std::cin >> kelime) {
        ++sayac[kelime];  // Anahtar yoksa 0 ile oluşur, sonra bir artar.
        ++toplam;
    }
    if (sayac.empty()) {
        std::cout << "Hiç kelime yok.\n";
        return 1;
    }
    std::string enCok;
    int enCokSayi = 0;
    for (const auto& [ad, sayi] : sayac) {
        std::cout << ad << ": " << sayi << "\n";
        if (sayi > enCokSayi) {
            enCok = ad;
            enCokSayi = sayi;
        }
    }
    std::cout << "Toplam " << toplam << " kelime, " << sayac.size() << " farklı\n";
    std::cout << "En çok geçen: " << enCok << "\n";
    return 0;
}
