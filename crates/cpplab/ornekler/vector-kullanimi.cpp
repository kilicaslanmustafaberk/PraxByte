#include <iostream>
#include <vector>

int main() {
    std::vector<long long> sayilar;
    long long x = 0;
    // Girdi bitene kadar okunur; bellek sınırını aşmamak için en çok 1000 sayı alınır.
    while (sayilar.size() < 1000 && std::cin >> x) {
        // Sınır sayesinde 1000 sayının toplamı bile long long türünde taşmaz.
        if (x < -1000000000000LL || x > 1000000000000LL) {
            std::cout << "Sayılar -10^12 ile 10^12 arasında olmalı.\n";
            return 1;
        }
        sayilar.push_back(x);
    }
    if (sayilar.size() < 1000 && !std::cin.eof()) {
        std::cout << "Sayı olmayan bir girdide okuma durdu.\n";
    }
    if (sayilar.empty()) {
        std::cout << "Hiç sayı okunmadı.\n";
        return 0;
    }
    long long toplam = 0;
    for (long long s : sayilar) {
        toplam += s;
    }
    std::cout << "Okunan sayı adedi: " << sayilar.size() << "\n";
    std::cout << "Toplam: " << toplam << "\n";
    std::cout << "Son eleman: " << sayilar.back() << "\n";
    return 0;
}
