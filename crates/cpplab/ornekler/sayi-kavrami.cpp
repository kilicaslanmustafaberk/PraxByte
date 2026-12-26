#include <concepts>
#include <iostream>

template <typename T>
concept Sayi = std::integral<T> || std::floating_point<T>;

template <Sayi T>
double ortalama(T a, T b) {
    return (static_cast<double>(a) + static_cast<double>(b)) / 2;
}

int main() {
    std::cout << ortalama(3, 4) << "\n";
    std::cout << ortalama(1.5, 2.0) << "\n";
    std::cout << "int uygun mu? " << (Sayi<int> ? "evet" : "hayır") << "\n";
    std::cout << "const char* uygun mu? " << (Sayi<const char*> ? "evet" : "hayır") << "\n";
    return 0;
}
