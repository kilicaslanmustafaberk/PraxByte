#include <iostream>

bool artikYil(int y) {
    return (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
}

int gecen = 0, kalan = 0;

void dene(int yil, bool beklenen) {
    if (artikYil(yil) == beklenen) {
        ++gecen;
    } else {
        ++kalan;
        std::cout << "KALDI: " << yil << "\n";
    }
}

int main() {
    dene(2024, true);    // dörde bölünür
    dene(2023, false);   // bölünmez
    dene(1900, false);   // yüze bölünür, dört yüze bölünmez
    dene(2000, true);    // dört yüze bölünür
    std::cout << gecen << " test geçti, " << kalan << " test kaldı\n";

    int yil = 0;
    if (std::cin >> yil && yil > 0) {
        std::cout << yil << (artikYil(yil) ? ": artık yıl" : ": artık yıl değil") << "\n";
    }
    return kalan == 0 ? 0 : 1;
}
