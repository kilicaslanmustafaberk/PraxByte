#include <iostream>
#include <sstream>
#include <string>
#include <vector>

struct Ogrenci {
    std::string ad;
    int vize = 0;
    int final = 0;
};

const int EN_COK_OGRENCI = 100;
const std::string BASLIK = "PRAXBYTE-NOT 1";

bool notGecerli(int n) { return n >= 0 && n <= 100; }

// Ortalama onda bir hassasiyetle tamsayı tutulur: 86.5 → 865. Vize %40, final %60.
int ortalamaOnda(const Ogrenci& o) { return o.vize * 4 + o.final * 6; }

char harfNotu(int ortOnda) {
    if (ortOnda >= 850) return 'A';
    if (ortOnda >= 700) return 'B';
    if (ortOnda >= 550) return 'C';
    if (ortOnda >= 450) return 'D';
    return 'F';
}

std::string ondaBir(int deger) {
    return std::to_string(deger / 10) + "." + std::to_string(deger % 10);
}

// Kayıtları metin biçiminde yazar. Kendi bilgisayarında buraya dosya akışı verilebilir.
void kaydet(std::ostream& cikis, const std::vector<Ogrenci>& liste) {
    cikis << BASLIK << '\n' << liste.size() << '\n';
    for (const Ogrenci& o : liste) {
        cikis << o.ad << ' ' << o.vize << ' ' << o.final << '\n';
    }
}

// Kayıtları okur. Önce geçici listeye okur; hata olursa hedef liste değişmez.
// Dönen değer 0 ise başarılıdır, değilse okunamayan kaydın sırasıdır.
int yukle(std::istream& giris, std::vector<Ogrenci>& hedef) {
    std::string baslik;
    if (!std::getline(giris, baslik) || baslik != BASLIK) return 1;
    int n = 0;
    if (!(giris >> n) || n < 0 || n > EN_COK_OGRENCI) return 1;
    std::vector<Ogrenci> gecici;
    for (int i = 0; i < n; ++i) {
        Ogrenci o;
        if (!(giris >> o.ad >> o.vize >> o.final) || !notGecerli(o.vize) ||
            !notGecerli(o.final)) {
            return i + 1;
        }
        gecici.push_back(o);
    }
    hedef.swap(gecici);
    return 0;
}

bool ayni(const std::vector<Ogrenci>& a, const std::vector<Ogrenci>& b) {
    if (a.size() != b.size()) return false;
    for (std::size_t i = 0; i < a.size(); ++i) {
        if (a[i].ad != b[i].ad || a[i].vize != b[i].vize || a[i].final != b[i].final) {
            return false;
        }
    }
    return true;
}

int main() {
    int n = 0;
    if (!(std::cin >> n)) {
        std::cout << "Öğrenci sayısı okunamadı.\n";
        return 1;
    }
    if (n < 1 || n > EN_COK_OGRENCI) {
        std::cout << "Öğrenci sayısı 1 ile " << EN_COK_OGRENCI << " arasında olmalı.\n";
        return 1;
    }
    std::vector<Ogrenci> sinif;
    for (int i = 0; i < n; ++i) {
        Ogrenci o;
        if (!(std::cin >> o.ad >> o.vize >> o.final)) {
            std::cout << i + 1 << ". öğrenci okunamadı.\n";
            return 1;
        }
        if (!notGecerli(o.vize) || !notGecerli(o.final)) {
            std::cout << o.ad << ": notlar 0 ile 100 arasında olmalı, kayıt atlandı.\n";
            continue;
        }
        sinif.push_back(o);
    }
    if (sinif.empty()) {
        std::cout << "Geçerli öğrenci yok.\n";
        return 1;
    }
    int toplam = 0;
    for (const Ogrenci& o : sinif) {
        int ort = ortalamaOnda(o);
        toplam += ort;
        std::cout << o.ad << ": ortalama " << ondaBir(ort) << ", harf " << harfNotu(ort) << '\n';
    }
    int adet = static_cast<int>(sinif.size());
    // Yarım onda biri yukarı yuvarla.
    std::cout << "Sınıf ortalaması: " << ondaBir((toplam * 2 + adet) / (adet * 2)) << '\n';

    // Laboratuvar dosya yazmaya izin vermez; dosyanın yerine bellekteki akış kullanılır.
    std::stringstream dosya;
    kaydet(dosya, sinif);
    std::cout << "Kayıt yazıldı: " << sinif.size() << " öğrenci\n";
    std::vector<Ogrenci> okunan;
    int hata = yukle(dosya, okunan);
    std::cout << "Geri okundu: " << okunan.size() << " öğrenci, veriler "
              << (hata == 0 && ayni(sinif, okunan) ? "aynı" : "farklı") << '\n';

    std::stringstream bozuk(BASLIK + "\n2\nAli 50 60\nVeli x 70\n");
    hata = yukle(bozuk, okunan);
    if (hata != 0) {
        std::cout << "Bozuk kayıt denemesi: kayıt " << hata << " okunamadı; önceki "
                  << okunan.size() << " kayıt korunuyor\n";
    }
    return 0;
}
