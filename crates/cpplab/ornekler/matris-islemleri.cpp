#include <iostream>

// Matrisi satır satır okur; eksik veya sınır dışı sayıda false döner.
bool oku(long long m[2][2]) {
    for (int i = 0; i < 2; ++i) {
        for (int j = 0; j < 2; ++j) {
            if (!(std::cin >> m[i][j]) || m[i][j] < -1000000 || m[i][j] > 1000000) return false;
        }
    }
    return true;
}

int main() {
    long long a[2][2] = {}, b[2][2] = {};
    if (!oku(a) || !oku(b)) {
        std::cout << "İki adet 2x2 matris için 8 sayı gir (-10^6 ile 10^6 arası).\n";
        return 1;
    }
    std::cout << "Toplam:\n";
    for (int i = 0; i < 2; ++i) {
        std::cout << a[i][0] + b[i][0] << " " << a[i][1] + b[i][1] << "\n";
    }
    std::cout << "Çarpım:\n";
    for (int i = 0; i < 2; ++i) {
        for (int j = 0; j < 2; ++j) {
            long long t = 0;
            for (int k = 0; k < 2; ++k) {
                t += a[i][k] * b[k][j];
            }
            std::cout << t << (j == 0 ? " " : "\n");
        }
    }
    return 0;
}
