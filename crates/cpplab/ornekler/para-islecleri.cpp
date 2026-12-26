#include <iostream>

struct Para {
    long long kurus = 0;
};

Para operator+(Para a, Para b) { return {a.kurus + b.kurus}; }
bool operator==(Para a, Para b) { return a.kurus == b.kurus; }

std::ostream& operator<<(std::ostream& cikis, Para p) {
    long long k = p.kurus % 100;
    return cikis << p.kurus / 100 << "," << (k < 10 ? "0" : "") << k << " TL";
}

int main() {
    Para a, b;
    if (!(std::cin >> a.kurus >> b.kurus) || a.kurus < 0 || b.kurus < 0 ||
        a.kurus > 1000000000 || b.kurus > 1000000000) {
        std::cout << "İki tutarı kuruş olarak, eksi olmadan gir.\n";
        return 1;
    }
    std::cout << a << " + " << b << " = " << a + b << "\n";
    std::cout << (a == b ? "Tutarlar eşit" : "Tutarlar farklı") << "\n";
    return 0;
}
