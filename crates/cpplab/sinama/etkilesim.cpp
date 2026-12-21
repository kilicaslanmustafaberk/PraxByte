// 0.7.3F etkileşimli konsol sınaması. Yalnız cpplab-sinama etkilesim komutu kullanır.
#include <iostream>
#include <string>

int main() {
    // endl yok: cin, cout'a bağlı (tie) olduğundan okumadan önce istem kendiliğinden boşaltılır.
    std::cout << "Adın? ";
    std::string satir;
    if (!std::getline(std::cin, satir)) {
        std::cout << "ad yok\n";
        return 1;
    }
    std::cout << "Merhaba, " << satir << "!" << std::endl;
    int n = 0;
    while (std::getline(std::cin, satir)) {
        if (satir == "son") {
            std::cout << "Hoşça kal" << std::endl;
            return 0;
        }
        if (satir == "hata") {
            std::cerr << "uyarı: stderr satırı" << std::endl;
            continue;
        }
        if (satir == "cok") {
            const std::string s(1024, 'x');
            for (int i = 0; i < 200; ++i) std::cout << s << '\n';
            std::cout.flush();
            continue;
        }
        if (satir == "dongu") {
            volatile unsigned long long k = 0;
            for (;;) k = k + 1;
        }
        ++n;
        std::cout << "Satır " << n << ": " << satir << std::endl;
    }
    std::cout << "girdi bitti " << n << std::endl;
    return 0;
}
