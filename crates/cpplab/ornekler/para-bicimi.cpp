#include <iostream>

// 1205 kuruşu "12.05 TL" biçiminde yazar.
void yaz(long long kurus) {
    long long artan = kurus % 100;
    std::cout << kurus / 100 << "." << (artan < 10 ? "0" : "") << artan << " TL\n";
}

int main() {
    long long tutar = 0;
    int yuzde = 0;
    if (!(std::cin >> tutar >> yuzde) || tutar < 0 || tutar > 1000000000000LL || yuzde < 0 ||
        yuzde > 100) {
        std::cout << "Kuruş cinsinden tutarı ve 0-100 arası yüzdeyi gir.\n";
        return 1;
    }
    // 100'e bölmeden önce 50 eklemek yarım kuruşu yukarı yuvarlar.
    long long pay = (tutar * yuzde + 50) / 100;
    std::cout << "Tutar: ";
    yaz(tutar);
    std::cout << "Yüzde " << yuzde << ": ";
    yaz(pay);
    return 0;
}
