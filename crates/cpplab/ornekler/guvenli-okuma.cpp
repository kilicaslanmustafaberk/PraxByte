#include <iostream>
#include <limits>

int main() {
    int yas = 0;
    std::cout << "Yaşını yaz (0-130):\n";
    while (!(std::cin >> yas) || yas < 0 || yas > 130) {
        if (std::cin.eof()) {
            std::cout << "Geçerli bir yaş girilmedi.\n";
            return 1;
        }
        std::cin.clear();  // Hata durumunu kaldırır.
        // Satırın kalanını atar; atılmazsa aynı hatalı metin yeniden okunurdu.
        std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
        std::cout << "Geçersiz giriş, yeniden dene:\n";
    }
    std::cout << "Kaydedildi: " << yas << "\n";
    return 0;
}
