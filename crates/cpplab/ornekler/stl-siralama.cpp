#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> adlar;
    std::string ad;
    while (adlar.size() < 100 && std::cin >> ad) {
        adlar.push_back(ad);
    }
    // Karşılaştırma bayt değerine göredir: "Çağla", "Zeynep" adından sonra gelir.
    std::sort(adlar.begin(), adlar.end());
    std::cout << "Sıralı:";
    for (const std::string& a : adlar) {
        std::cout << " " << a;
    }
    std::cout << "\n";
    // stable_sort eşit uzunluktaki adların önceki sırasını korur; size() bayt sayar.
    std::stable_sort(adlar.begin(), adlar.end(), [](const std::string& x, const std::string& y) {
        return x.size() < y.size();
    });
    std::cout << "En kısa ad: " << (adlar.empty() ? "-" : adlar.front()) << "\n";
    return 0;
}
