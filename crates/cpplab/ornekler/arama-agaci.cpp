#include <algorithm>
#include <iostream>
#include <memory>

struct Dugum {
    int deger = 0;
    std::unique_ptr<Dugum> sol, sag;
};

void ekle(std::unique_ptr<Dugum>& d, int x) {
    if (!d) {
        d = std::make_unique<Dugum>();
        d->deger = x;
    } else if (x < d->deger) {
        ekle(d->sol, x);
    } else if (x > d->deger) {
        ekle(d->sag, x);
    }
}

void sirali(const std::unique_ptr<Dugum>& d) {
    if (!d) return;
    sirali(d->sol);
    std::cout << " " << d->deger;
    sirali(d->sag);
}

int yukseklik(const std::unique_ptr<Dugum>& d) {
    if (!d) return 0;
    return 1 + std::max(yukseklik(d->sol), yukseklik(d->sag));
}

int main() {
    std::unique_ptr<Dugum> kok;
    int x = 0;
    for (int adet = 0; adet < 100 && std::cin >> x; ++adet) ekle(kok, x);
    std::cout << "Sıralı:";
    sirali(kok);
    std::cout << "\nYükseklik: " << yukseklik(kok) << "\n";
    return 0;
}
