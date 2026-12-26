#include <iostream>

int main() {
    constexpr int acilis = 42;
    constexpr int kilometreUcreti = 28;
    constexpr int enAzUcret = 135;

    int km = 0;
    if (!(std::cin >> km) || km < 0 || km > 1000) {
        std::cout << "Yol 0 ile 1000 km arasında olmalı.\n";
        return 1;
    }
    int ucret = acilis + km * kilometreUcreti;
    if (ucret < enAzUcret) {
        ucret = enAzUcret;
    }
    std::cout << km << " km: " << ucret << " TL\n";
    return 0;
}
