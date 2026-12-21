#include <iostream>

int main() {
    int puan = 0;
    if (!(std::cin >> puan) || puan < 0 || puan > 100) {
        std::cout << "Puan 0 ile 100 arasında bir tam sayı olmalı.\n";
        return 1;
    }
    char harf;
    if (puan >= 85) {
        harf = 'A';
    } else if (puan >= 70) {
        harf = 'B';
    } else if (puan >= 60) {
        harf = 'C';
    } else if (puan >= 50) {
        harf = 'D';
    } else {
        harf = 'F';
    }
    std::cout << "Puan: " << puan << ", harf notu: " << harf << "\n";
    return 0;
}
