#include <iostream>
#include <stdexcept>

int cek(int bakiye, int tutar) {
    if (tutar <= 0) throw std::invalid_argument("tutar sıfırdan büyük olmalı");
    if (tutar > bakiye) throw std::runtime_error("bakiye yetersiz");
    return bakiye - tutar;
}

int main() {
    int bakiye = 100;
    int tutar = 0;
    while (std::cin >> tutar) {
        try {
            bakiye = cek(bakiye, tutar);
            std::cout << tutar << " çekildi, kalan " << bakiye << "\n";
        } catch (const std::invalid_argument& e) {
            std::cout << "Geçersiz istek: " << e.what() << "\n";
        } catch (const std::exception& e) {
            std::cout << "Olmadı: " << e.what() << "\n";
        }
    }
    std::cout << "Son bakiye: " << bakiye << "\n";
    return 0;
}
