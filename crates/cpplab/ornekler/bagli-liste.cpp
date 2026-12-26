#include <iostream>
#include <memory>
#include <utility>

struct Dugum {
    int deger;
    std::unique_ptr<Dugum> sonraki;
};

void yaz(const Dugum* d) {
    for (; d; d = d->sonraki.get()) std::cout << d->deger << " -> ";
    std::cout << "son\n";
}

int main() {
    int silinecek = 0;
    if (!(std::cin >> silinecek)) {
        std::cout << "Önce silinecek değeri, sonra listeyi gir.\n";
        return 1;
    }
    std::unique_ptr<Dugum> bas;
    int adet = 0;
    for (int x = 0; adet < 100 && std::cin >> x; ++adet) {
        // Yeni düğüm eski başı sahiplenir, sonra kendisi baş olur.
        bas = std::make_unique<Dugum>(Dugum{x, std::move(bas)});
    }
    yaz(bas.get());

    // yer, incelenen düğümü tutan işaretçiye bakar: baş da olabilir, bir önceki düğümün bağı da.
    std::unique_ptr<Dugum>* yer = &bas;
    while (*yer && (*yer)->deger != silinecek) yer = &(*yer)->sonraki;
    if (*yer) {
        std::unique_ptr<Dugum> kalan = std::move((*yer)->sonraki);
        *yer = std::move(kalan);
        std::cout << silinecek << " silindi: ";
    } else {
        std::cout << silinecek << " yok: ";
    }
    yaz(bas.get());
    return 0;
}
