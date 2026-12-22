#include <iostream>

// Bir satır yazar: önce boşluklar, sonra yıldızlar.
void satirYaz(int bosluk, int yildiz) {
    for (int i = 0; i < bosluk; ++i) {
        std::cout << ' ';
    }
    for (int i = 0; i < yildiz; ++i) {
        std::cout << '*';
    }
    std::cout << "\n";
}

int main() {
    int n = 0;
    if (!(std::cin >> n) || n < 1 || n > 20) {
        std::cout << "1 ile 20 arasında bir boyut gir.\n";
        return 1;
    }
    std::cout << "Kare\n";
    for (int satir = 1; satir <= n; ++satir) {
        satirYaz(0, n);
    }
    std::cout << "Sola dayalı üçgen\n";
    for (int satir = 1; satir <= n; ++satir) {
        satirYaz(0, satir);
    }
    std::cout << "Sağa dayalı üçgen\n";
    for (int satir = 1; satir <= n; ++satir) {
        satirYaz(n - satir, satir);
    }
    std::cout << "Ters üçgen\n";
    for (int satir = n; satir >= 1; --satir) {
        satirYaz(0, satir);
    }
    return 0;
}
