#include <iostream>

int main() {
    long long bakiye = 1000;
    int secim = 0;
    // 1: bakiye, 2 tutar: para çek, 3 tutar: para yatır, 0: çıkış. En çok 100 işlem yapılır.
    for (int islem = 0; islem < 100 && std::cin >> secim && secim != 0; ++islem) {
        if (secim == 1) {
            std::cout << "Bakiye: " << bakiye << " TL\n";
            continue;
        }
        if (secim != 2 && secim != 3) {
            std::cout << "Geçersiz seçim: " << secim << "\n";
            continue;
        }
        long long tutar = 0;
        if (!(std::cin >> tutar)) {
            std::cout << "Tutar okunamadı.\n";
            break;
        }
        if (tutar < 10 || tutar > 10000 || tutar % 10 != 0) {
            std::cout << "Tutar 10 ile 10000 TL arasında ve 10'un katı olmalı.\n";
        } else if (secim == 3) {
            bakiye += tutar;
            std::cout << "Yatırıldı: " << tutar << " TL\n";
        } else if (tutar > bakiye) {
            std::cout << "Yetersiz bakiye: " << tutar << " TL çekilemedi.\n";
        } else {
            bakiye -= tutar;
            std::cout << "Çekildi: " << tutar << " TL\n";
        }
    }
    std::cout << "Son bakiye: " << bakiye << " TL\n";
    return 0;
}
