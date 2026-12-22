#include <iostream>

int main() {
    int a = 0;
    int b = 0;
    std::cin >> a >> b;

    // Toplam, int'ten geniş bir türde tutulur; iki int'in toplamı buraya her zaman sığar.
    long long toplam = a;
    toplam += b;

    std::cout << "Toplam: " << toplam << "\n";
    return 0;
}
