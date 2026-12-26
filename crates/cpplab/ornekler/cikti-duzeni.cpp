#include <iostream>

int main() {
    std::cout << "KIRTASİYE\n";
    std::cout << "---------\n";
    // \t sonraki sekme durağına atlar; kısa adlar aynı hizaya gelir.
    std::cout << "Kalem\t" << 15 << " TL\n";
    std::cout << "Silgi\t" << 8 << " TL\n";
    // Metnin içinde tırnak yazmak için önüne ters bölü konur.
    std::cout << "Not: \"İade 14 gün\"\n";
    std::cout << "Toplam: " << 15 + 8 << " TL\n";
    return 0;
}
