#include <iostream>
#include <string>
#include <vector>

template <typename T>
class Yigin {
public:
    void ekle(const T& x) { ogeler_.push_back(x); }
    bool al(T& hedef) {
        if (ogeler_.empty()) return false;
        hedef = ogeler_.back();
        ogeler_.pop_back();
        return true;
    }
    std::size_t boyut() const { return ogeler_.size(); }

private:
    std::vector<T> ogeler_;
};

int main() {
    Yigin<int> sayilar;
    int x = 0;
    while (std::cin >> x) sayilar.ekle(x);
    std::cout << "Yığında " << sayilar.boyut() << " sayı var:";
    while (sayilar.al(x)) std::cout << " " << x;
    std::cout << "\n";

    Yigin<std::string> sayfalar;
    sayfalar.ekle("ana sayfa");
    sayfalar.ekle("ürünler");
    std::string s;
    if (sayfalar.al(s)) std::cout << "Geri: " << s << "\n";
    return 0;
}
