#include <iostream>
#include <string>

struct Ogrenci {
    std::string ad;
    int vize = 0;
    int finalNotu = 0;
};

double ortalama(const Ogrenci& o) {
    return o.vize * 0.4 + o.finalNotu * 0.6;
}

int main() {
    Ogrenci sinif[3];
    for (Ogrenci& o : sinif) {
        if (!(std::cin >> o.ad >> o.vize >> o.finalNotu)) {
            std::cout << "Her satıra ad, vize ve final notu yaz.\n";
            return 1;
        }
    }
    const Ogrenci* enIyi = &sinif[0];
    for (const Ogrenci& o : sinif) {
        std::cout << o.ad << ": " << ortalama(o) << "\n";
        if (ortalama(o) > ortalama(*enIyi)) {
            enIyi = &o;
        }
    }
    std::cout << "En yüksek: " << enIyi->ad << "\n";
    return 0;
}
