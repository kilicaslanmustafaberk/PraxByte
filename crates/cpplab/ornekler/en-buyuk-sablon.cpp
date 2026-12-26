#include <iostream>
#include <string>

template <typename T>
T enBuyuk(T a, T b) {
    return b > a ? b : a;
}

int main() {
    std::cout << enBuyuk(3, 8) << "\n";
    std::cout << enBuyuk(2.5, 1.75) << "\n";
    std::cout << enBuyuk(std::string("elma"), std::string("armut")) << "\n";
    // Türler farklıysa hangisinin kullanılacağı açıkça yazılır.
    std::cout << enBuyuk<double>(3, 3.5) << "\n";
    return 0;
}
