// Exception (istisna): fırlatma, yakalama, yığın çözülürken yıkıcılar, standart türler.
#include <iostream>
#include <stdexcept>
#include <string>
#include <vector>
struct Koruma {
    ~Koruma() { std::cout << "temizlendi\n"; }
};
int bol(int a, int b) {
    if (b == 0) throw std::invalid_argument("sıfıra bölme");
    return a / b;
}
int main() {
    try {
        Koruma k;
        std::cout << bol(10, 2) << "\n" << bol(1, 0) << "\n";
    } catch (const std::invalid_argument& e) {
        std::cout << "yakalandı: " << e.what() << "\n";
    }
    try {
        std::vector<int> v(3);
        std::cout << v.at(5) << "\n";
    } catch (const std::out_of_range&) {
        std::cout << "aralık dışı\n";
    }
    try {
        std::cout << std::stoi("abc") << "\n";
    } catch (const std::exception&) {
        std::cout << "sayı değil\n";
    }
    try {
        try { throw 7; } catch (int) { throw; }
    } catch (int n) {
        std::cout << "yeniden " << n << "\n";
    }
    return 0;
}
