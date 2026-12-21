#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> sayilar{1, 2, 3, 4, 5, 6, 7, 8, 9, 10};
    auto cift_mi = [](int x) { return x % 2 == 0; };
    std::cout << "Çift sayılar: " << std::count_if(sayilar.begin(), sayilar.end(), cift_mi)
              << "\n";
    int carpan = 3;
    std::vector<int> sonuc(sayilar.size());
    // [carpan] yakalaması değişkenin kopyasını lambda içine alır.
    std::transform(sayilar.begin(), sayilar.end(), sonuc.begin(),
                   [carpan](int x) { return x * carpan; });
    std::cout << "Üç katları:";
    for (int s : sonuc) {
        std::cout << " " << s;
    }
    std::cout << "\n";
    return 0;
}
