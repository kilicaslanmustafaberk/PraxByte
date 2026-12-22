#include <iostream>
#include <string>

// Her çağrı bir basamak içeriden yazılır; böylece iç içe çağrılar görünür.
long long faktoriyel(int n, int derinlik) {
    std::string bosluk(derinlik * 2, ' ');
    std::cout << bosluk << "faktoriyel(" << n << ") çağrıldı\n";
    if (n <= 1) {  // Durma koşulu: burada yeni çağrı yapılmaz.
        std::cout << bosluk << "1 döndü\n";
        return 1;
    }
    long long sonuc = n * faktoriyel(n - 1, derinlik + 1);
    std::cout << bosluk << sonuc << " döndü\n";
    return sonuc;
}

int main() {
    int n = 0;
    if (!(std::cin >> n) || n < 0 || n > 15) {
        std::cout << "0 ile 15 arasında bir sayı gir.\n";
        return 1;
    }
    long long sonuc = faktoriyel(n, 0);
    std::cout << n << "! = " << sonuc << "\n";
    return 0;
}
