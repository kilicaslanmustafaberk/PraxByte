#include <iostream>

void ziyaret() {
    int yerel = 0;            // her çağrıda yeniden oluşur
    static int kalici = 0;    // bir kez oluşur, program bitene kadar yaşar
    ++yerel;
    ++kalici;
    std::cout << "yerel = " << yerel << ", kalıcı = " << kalici << "\n";
}

int main() {
    for (int i = 0; i < 3; ++i) {
        ziyaret();
    }
    int x = 1;
    {
        int x = 99;           // içteki x, dıştakini geçici olarak gizler
        std::cout << "içeride x = " << x << "\n";
    }
    std::cout << "dışarıda x = " << x << "\n";
    return 0;
}
