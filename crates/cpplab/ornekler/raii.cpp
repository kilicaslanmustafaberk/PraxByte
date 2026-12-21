#include <iostream>
#include <string>
#include <utility>

// Kurucu kaynağı alır, yıkıcı bırakır. Kapsamdan nasıl çıkılırsa çıkılsın yıkıcı çalışır.
class Kaynak {
public:
    explicit Kaynak(std::string ad) : ad_(std::move(ad)) {
        std::cout << "Kaynak açıldı: " << ad_ << "\n";
    }
    ~Kaynak() { std::cout << "Kaynak kapatıldı: " << ad_ << "\n"; }
    Kaynak(const Kaynak&) = delete;
    Kaynak& operator=(const Kaynak&) = delete;

private:
    std::string ad_;
};

int main() {
    {
        Kaynak a("dosya-1");
        Kaynak b("dosya-2");
        std::cout << "İşlem yapılıyor\n";
    }
    std::cout << "Kapsamdan çıkıldı\n";
    return 0;
}
