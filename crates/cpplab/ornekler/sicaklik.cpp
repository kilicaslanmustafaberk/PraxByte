#include <iomanip>
#include <iostream>

int main() {
    double c = 0.0;
    if (!(std::cin >> c) || c < -273.15 || c > 1000000.0) {
        std::cout << "Geçerli bir Celsius değeri gir (en az -273.15).\n";
        return 1;
    }
    double f = c * 9.0 / 5.0 + 32.0;
    std::cout << std::fixed << std::setprecision(1);
    std::cout << c << " °C = " << f << " °F\n";
    return 0;
}
