#include <iostream>

class Baglanti {
public:
    Baglanti() : no_(++sonNo_) {
        ++acik_;
        std::cout << no_ << " açıldı, açık: " << acik_ << "\n";
    }
    ~Baglanti() {
        --acik_;
        std::cout << no_ << " kapandı, açık: " << acik_ << "\n";
    }
    Baglanti(const Baglanti&) = delete;
    Baglanti& operator=(const Baglanti&) = delete;
    static int acik() { return acik_; }

private:
    int no_;
    static inline int sonNo_ = 0;
    static inline int acik_ = 0;
};

int main() {
    Baglanti a;
    {
        Baglanti b;
    }
    Baglanti c;
    std::cout << "Şu an açık: " << Baglanti::acik() << "\n";
    return 0;
}
