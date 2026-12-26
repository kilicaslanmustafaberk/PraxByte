#include <iostream>

int alan(int kenar) {
    std::cout << "[kare] ";
    return kenar * kenar;
}

int alan(int en, int boy) {
    std::cout << "[dikdörtgen] ";
    return en * boy;
}

double alan(double yaricap) {
    std::cout << "[daire] ";
    return 3.14 * yaricap * yaricap;
}

int main() {
    std::cout << alan(5) << "\n";
    std::cout << alan(5, 3) << "\n";
    std::cout << alan(5.0) << "\n";
    return 0;
}
