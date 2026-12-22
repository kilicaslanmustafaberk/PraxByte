#include <iostream>
#include <memory>
#include <vector>

struct Kutu {
    explicit Kutu(int no) : no(no) { std::cout << "Kutu " << no << " oluştu\n"; }
    ~Kutu() { std::cout << "Kutu " << no << " silindi\n"; }
    Kutu(const Kutu&) = delete;
    Kutu& operator=(const Kutu&) = delete;
    int no;
};

int main() {
    int n = 0;
    if (!(std::cin >> n) || n < 1 || n > 20) {
        std::cout << "1 ile 20 arasında bir sayı gir.\n";
        return 1;
    }
    // 1. Elle: new[] ile alınan yer delete[] ile geri verilmelidir.
    int* kareler = new int[n];
    int toplam = 0;
    for (int i = 0; i < n; ++i) {
        kareler[i] = (i + 1) * (i + 1);
        toplam += kareler[i];
    }
    std::cout << "Karelerin toplamı: " << toplam << "\n";
    delete[] kareler;
    kareler = nullptr;

    // 2. vector: yeri kendisi alır ve geri verir.
    std::vector<int> liste(n, 7);
    std::cout << "vector boyutu: " << liste.size() << "\n";

    // 3. unique_ptr: tek nesnenin sahibidir, blok bitince nesneyi siler.
    {
        auto kutu = std::make_unique<Kutu>(1);
        std::cout << "Blok içinde kutu " << kutu->no << " kullanılıyor\n";
    }
    std::cout << "Blok bitti\n";
    return 0;
}
