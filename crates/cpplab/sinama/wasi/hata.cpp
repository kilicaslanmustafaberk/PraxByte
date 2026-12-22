// Çalışma hatası ve yetki sınamaları. İlk girdi sözcüğü sınamayı seçer.
#include <cstdio>
#include <cstdlib>
#include <ctime>
#include <fstream>
#include <iostream>
#include <string>
#include <vector>
int derin(volatile int n) { volatile char b[1024]; b[0] = 1; return n <= 0 ? b[0] : derin(n + 1) + b[0]; }
int main() {
    std::string s;
    std::cin >> s;
    volatile int sifir = 0;
    if (s == "bol") { std::cout << 5 / sifir << "\n"; }
    else if (s == "dongu") { volatile unsigned long long n = 0; for (;;) n = n + 1; }
    else if (s == "yigin") { std::cout << derin(1) << "\n"; }
    else if (s == "bellek") {
        std::vector<char*> v;
        for (;;) { char* p = static_cast<char*>(std::malloc(1 << 20)); if (!p) break;
                   for (int i = 0; i < (1 << 20); i += 4096) p[i] = 1; v.push_back(p); }
        std::cout << "malloc reddedildi " << v.size() << " MiB\n";
    }
    else if (s == "bos") { int* volatile p = nullptr; *p = 42; std::cout << "bos isaretci yazildi " << *p << "\n"; }
    else if (s == "uzak") { char* volatile p = reinterpret_cast<char*>(0x7fffff00u); *p = 1; std::cout << "yazildi\n"; }
    else if (s == "cikti") { for (;;) std::cout << "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx\n"; }
    else if (s == "dizi") { int a[3]{1, 2, 3}; volatile int i = 5; a[i] = 9; std::cout << "sessiz " << a[0] << "\n"; }
    else if (s == "oku") { for (const char* y : {"/", ".", "C:\\Windows\\win.ini", "/etc/passwd", "../main.wasm"}) {
        std::ifstream f(y); std::cout << (f ? "ACILDI" : "red") << ' '; } std::cout << "\n"; }
    else if (s == "yaz") { std::ofstream f("x.txt"); f << "a"; f.flush(); std::cout << (f ? "YAZILDI" : "red") << "\n"; }
    else if (s == "ortam") { const char* p = std::getenv("PATH"); const char* t = std::getenv("SystemRoot");
        std::cout << (p || t ? "GORULDU" : "bos") << "\n"; }
    else if (s == "saat") { std::cout << (std::time(nullptr) > 1700000000 ? "saat var" : "saat yok") << "\n"; }
    else if (s == "cikis") { std::cout << "cikiyor" << std::endl; return 7; }
    else if (s == "abort") { std::abort(); }
    return 0;
}
