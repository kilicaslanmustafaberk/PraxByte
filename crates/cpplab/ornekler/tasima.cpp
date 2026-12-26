#include <iostream>
#include <string>
#include <utility>
#include <vector>

int main() {
    std::vector<int> a{1, 2, 3, 4};
    std::vector<int> kopya = a;
    std::cout << "Kopyadan sonra a: " << a.size() << ", kopya: " << kopya.size() << "\n";

    std::vector<int> yeni = std::move(a);
    std::cout << "Taşımadan sonra a: " << a.size() << ", yeni: " << yeni.size() << "\n";

    // Taşınan değişken yeniden kullanılabilir; önce ona yeni değer verilir.
    a = {7};
    std::cout << "Yeniden doldurunca a: " << a.size() << "\n";
    return 0;
}
