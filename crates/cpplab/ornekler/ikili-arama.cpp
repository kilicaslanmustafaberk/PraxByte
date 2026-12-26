#include <iostream>

int main() {
    constexpr int N = 16;
    int v[N];
    for (int i = 0; i < N; ++i) v[i] = i * 3;  // 0 3 6 ... 45
    int aranan = 0;
    if (!(std::cin >> aranan)) {
        std::cout << "Bir tam sayı gir.\n";
        return 1;
    }
    int bas = 0, son = N - 1;
    while (bas <= son) {
        int orta = bas + (son - bas) / 2;
        std::cout << bas << "-" << son << " arası, orta değer " << v[orta] << "\n";
        if (v[orta] == aranan) {
            std::cout << aranan << " bulundu, dizin " << orta << "\n";
            return 0;
        }
        if (v[orta] < aranan) bas = orta + 1;
        else son = orta - 1;
    }
    std::cout << aranan << " yok\n";
    return 0;
}
