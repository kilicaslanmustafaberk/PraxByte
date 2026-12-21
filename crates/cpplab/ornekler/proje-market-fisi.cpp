#include <iostream>
#include <string>

// Tutarlar kuruş cinsinden tamsayı tutulur; ondalıklı sayı yuvarlama hatası oluşmaz.
using Kurus = long long;

const Kurus INDIRIM_ESIGI = 50000;  // 500,00 TL ve üzeri alışverişte indirim
const int INDIRIM_YUZDE = 10;
const int KDV_YUZDE = 20;
const int EN_COK_URUN = 50;
const int EN_COK_ADET = 1000;
const Kurus EN_COK_FIYAT = 10000000;  // 100.000,00 TL

// "12.50" ya da "7" biçimindeki fiyatı kuruşa çevirir; geçersizse -1 döner.
Kurus fiyatOku(const std::string& metin) {
    Kurus lira = 0;
    int kurus = 0;
    int ondalik = -1;  // virgülden sonra okunan basamak sayısı
    if (metin.empty()) return -1;
    for (char c : metin) {
        if (c == '.') {
            if (ondalik >= 0) return -1;
            ondalik = 0;
        } else if (c >= '0' && c <= '9') {
            if (ondalik < 0) {
                lira = lira * 10 + (c - '0');
                if (lira * 100 > EN_COK_FIYAT) return -1;
            } else {
                if (ondalik == 2) return -1;
                kurus = kurus * 10 + (c - '0');
                ++ondalik;
            }
        } else {
            return -1;
        }
    }
    if (ondalik == 0) return -1;     // "12." eksik
    if (ondalik == 1) kurus *= 10;   // "12.5" → 50 kuruş
    Kurus sonuc = lira * 100 + kurus;
    return sonuc > EN_COK_FIYAT ? -1 : sonuc;
}

// Yüzde hesabı yarım kuruşu yukarı yuvarlar.
Kurus yuzdesi(Kurus tutar, int yuzde) {
    return (tutar * yuzde + 50) / 100;
}

void yaz(const std::string& etiket, Kurus tutar) {
    Kurus kurus = tutar % 100;
    std::cout << etiket << tutar / 100 << '.' << (kurus < 10 ? "0" : "") << kurus << " TL\n";
}

int main() {
    int n = 0;
    if (!(std::cin >> n)) {
        std::cout << "Ürün sayısı okunamadı.\n";
        return 1;
    }
    if (n < 1 || n > EN_COK_URUN) {
        std::cout << "Ürün sayısı 1 ile " << EN_COK_URUN << " arasında olmalı.\n";
        return 1;
    }
    Kurus araToplam = 0;
    for (int i = 0; i < n; ++i) {
        std::string ad, adetMetni, fiyatMetni;
        if (!(std::cin >> ad >> adetMetni >> fiyatMetni)) {
            std::cout << "Eksik ürün satırı: " << i + 1 << ". ürün okunamadı.\n";
            break;
        }
        int adet = 0;
        bool adetGecerli = !adetMetni.empty() && adetMetni.size() <= 4;
        for (char c : adetMetni) {
            if (c < '0' || c > '9') adetGecerli = false;
        }
        if (adetGecerli) adet = std::stoi(adetMetni);
        if (!adetGecerli || adet < 1 || adet > EN_COK_ADET) {
            std::cout << "Geçersiz adet: " << ad << '\n';
            continue;
        }
        Kurus fiyat = fiyatOku(fiyatMetni);
        if (fiyat <= 0) {
            std::cout << "Geçersiz fiyat: " << ad << '\n';
            continue;
        }
        Kurus satir = fiyat * adet;
        araToplam += satir;
        yaz(ad + " x" + std::to_string(adet) + " = ", satir);
    }
    Kurus indirim = araToplam >= INDIRIM_ESIGI ? yuzdesi(araToplam, INDIRIM_YUZDE) : 0;
    Kurus net = araToplam - indirim;
    Kurus kdv = yuzdesi(net, KDV_YUZDE);
    yaz("Ara toplam: ", araToplam);
    yaz("İndirim: ", indirim);
    yaz("KDV (%20): ", kdv);
    yaz("Genel toplam: ", net + kdv);
    return 0;
}
