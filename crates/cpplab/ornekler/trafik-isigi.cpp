#include <iostream>

enum class Isik { Kirmizi, Yesil, Sari };

Isik sonraki(Isik i) {
    switch (i) {
        case Isik::Kirmizi: return Isik::Yesil;
        case Isik::Yesil: return Isik::Sari;
        case Isik::Sari: return Isik::Kirmizi;
    }
    return Isik::Kirmizi;
}

const char* ad(Isik i) {
    switch (i) {
        case Isik::Kirmizi: return "Kırmızı";
        case Isik::Yesil: return "Yeşil";
        case Isik::Sari: return "Sarı";
    }
    return "?";
}

int main() {
    int adim = 0;
    if (!(std::cin >> adim) || adim < 1 || adim > 20) {
        std::cout << "Adım sayısı 1 ile 20 arasında olmalı.\n";
        return 1;
    }
    Isik i = Isik::Kirmizi;
    for (int n = 0; n < adim; ++n) {
        std::cout << ad(i) << "\n";
        i = sonraki(i);
    }
    return 0;
}
