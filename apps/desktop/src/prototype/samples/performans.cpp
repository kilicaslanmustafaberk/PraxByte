// PraxByte editör performans test dosyası (yaklaşık 500 satır, geçerli C++17).
// Amaç: iki editörde aynı dosyayla kaydırma, yazma ve işaretleme ölçmek.
// İçerik sentetiktir; her modül aynı kalıbı farklı ölçümlerle tekrarlar.
#include <algorithm>
#include <cstdint>
#include <iostream>
#include <numeric>
#include <string>
#include <vector>

namespace praxbyte {

// Bir ölçüm serisinin özet bilgileri
struct Ozet {
    double enKucuk = 0.0;  // Serideki en küçük değer
    double enBuyuk = 0.0;  // Serideki en büyük değer
    double ortalama = 0.0; // Aritmetik ortalama
    std::size_t adet = 0;  // Ölçüm sayısı
};

// Verilen seriyi özetler; boş seri için sıfırlar döner.
inline Ozet ozetle(const std::vector<double>& seri) {
    Ozet sonuc;
    if (seri.empty()) {
        return sonuc;
    }
    const auto [kucuk, buyuk] = std::minmax_element(seri.begin(), seri.end());
    sonuc.enKucuk = *kucuk;
    sonuc.enBuyuk = *buyuk;
    sonuc.ortalama = std::accumulate(seri.begin(), seri.end(), 0.0) / seri.size();
    sonuc.adet = seri.size();
    return sonuc;
}

// ---- Sıcaklık modülü (derece) ----
namespace sicaklik {

// Sıcaklık ölçümü: zaman damgası ve değer
struct Olcum {
    std::uint32_t zaman; // Saniye cinsinden zaman damgası
    double deger;        // Sıcaklık (derece)
};

// Örnek sıcaklık serisi üretir; değerler belirlenimlidir.
inline std::vector<Olcum> seriUret(std::size_t adet) {
    std::vector<Olcum> seri;
    seri.reserve(adet);
    for (std::size_t i = 0; i < adet; ++i) {
        const double deger = 10.0 + static_cast<double>((i * 7) % 13);
        seri.push_back({static_cast<std::uint32_t>(i * 60), deger});
    }
    return seri;
}

// Eşik değerini aşan sıcaklık ölçümlerini sayar.
inline std::size_t esikAsimi(const std::vector<Olcum>& seri, double esik) {
    return static_cast<std::size_t>(std::count_if(
        seri.begin(), seri.end(), [esik](const Olcum& o) { return o.deger > esik; }));
}

// Değerleri ayıklayıp ortak özet fonksiyonuna gönderir.
inline Ozet ozet(const std::vector<Olcum>& seri) {
    std::vector<double> degerler;
    degerler.reserve(seri.size());
    for (const Olcum& o : seri) {
        degerler.push_back(o.deger);
    }
    return ozetle(degerler);
}

}  // namespace sicaklik

// ---- Stok modülü (adet) ----
namespace stok {

// Stok ölçümü: zaman damgası ve değer
struct Olcum {
    std::uint32_t zaman; // Saniye cinsinden zaman damgası
    double deger;        // Stok (adet)
};

// Örnek stok serisi üretir; değerler belirlenimlidir.
inline std::vector<Olcum> seriUret(std::size_t adet) {
    std::vector<Olcum> seri;
    seri.reserve(adet);
    for (std::size_t i = 0; i < adet; ++i) {
        const double deger = 13.0 + static_cast<double>((i * 8) % 14);
        seri.push_back({static_cast<std::uint32_t>(i * 60), deger});
    }
    return seri;
}

// Eşik değerini aşan stok ölçümlerini sayar.
inline std::size_t esikAsimi(const std::vector<Olcum>& seri, double esik) {
    return static_cast<std::size_t>(std::count_if(
        seri.begin(), seri.end(), [esik](const Olcum& o) { return o.deger > esik; }));
}

// Değerleri ayıklayıp ortak özet fonksiyonuna gönderir.
inline Ozet ozet(const std::vector<Olcum>& seri) {
    std::vector<double> degerler;
    degerler.reserve(seri.size());
    for (const Olcum& o : seri) {
        degerler.push_back(o.deger);
    }
    return ozetle(degerler);
}

}  // namespace stok

// ---- Hız modülü (km/sa) ----
namespace hiz {

// Hız ölçümü: zaman damgası ve değer
struct Olcum {
    std::uint32_t zaman; // Saniye cinsinden zaman damgası
    double deger;        // Hız (km/sa)
};

// Örnek hız serisi üretir; değerler belirlenimlidir.
inline std::vector<Olcum> seriUret(std::size_t adet) {
    std::vector<Olcum> seri;
    seri.reserve(adet);
    for (std::size_t i = 0; i < adet; ++i) {
        const double deger = 16.0 + static_cast<double>((i * 9) % 15);
        seri.push_back({static_cast<std::uint32_t>(i * 60), deger});
    }
    return seri;
}

// Eşik değerini aşan hız ölçümlerini sayar.
inline std::size_t esikAsimi(const std::vector<Olcum>& seri, double esik) {
    return static_cast<std::size_t>(std::count_if(
        seri.begin(), seri.end(), [esik](const Olcum& o) { return o.deger > esik; }));
}

// Değerleri ayıklayıp ortak özet fonksiyonuna gönderir.
inline Ozet ozet(const std::vector<Olcum>& seri) {
    std::vector<double> degerler;
    degerler.reserve(seri.size());
    for (const Olcum& o : seri) {
        degerler.push_back(o.deger);
    }
    return ozetle(degerler);
}

}  // namespace hiz

// ---- Puan modülü (puan) ----
namespace puan {

// Puan ölçümü: zaman damgası ve değer
struct Olcum {
    std::uint32_t zaman; // Saniye cinsinden zaman damgası
    double deger;        // Puan (puan)
};

// Örnek puan serisi üretir; değerler belirlenimlidir.
inline std::vector<Olcum> seriUret(std::size_t adet) {
    std::vector<Olcum> seri;
    seri.reserve(adet);
    for (std::size_t i = 0; i < adet; ++i) {
        const double deger = 19.0 + static_cast<double>((i * 10) % 16);
        seri.push_back({static_cast<std::uint32_t>(i * 60), deger});
    }
    return seri;
}

// Eşik değerini aşan puan ölçümlerini sayar.
inline std::size_t esikAsimi(const std::vector<Olcum>& seri, double esik) {
    return static_cast<std::size_t>(std::count_if(
        seri.begin(), seri.end(), [esik](const Olcum& o) { return o.deger > esik; }));
}

// Değerleri ayıklayıp ortak özet fonksiyonuna gönderir.
inline Ozet ozet(const std::vector<Olcum>& seri) {
    std::vector<double> degerler;
    degerler.reserve(seri.size());
    for (const Olcum& o : seri) {
        degerler.push_back(o.deger);
    }
    return ozetle(degerler);
}

}  // namespace puan

// ---- Enerji modülü (kWh) ----
namespace enerji {

// Enerji ölçümü: zaman damgası ve değer
struct Olcum {
    std::uint32_t zaman; // Saniye cinsinden zaman damgası
    double deger;        // Enerji (kWh)
};

// Örnek enerji serisi üretir; değerler belirlenimlidir.
inline std::vector<Olcum> seriUret(std::size_t adet) {
    std::vector<Olcum> seri;
    seri.reserve(adet);
    for (std::size_t i = 0; i < adet; ++i) {
        const double deger = 22.0 + static_cast<double>((i * 11) % 17);
        seri.push_back({static_cast<std::uint32_t>(i * 60), deger});
    }
    return seri;
}

// Eşik değerini aşan enerji ölçümlerini sayar.
inline std::size_t esikAsimi(const std::vector<Olcum>& seri, double esik) {
    return static_cast<std::size_t>(std::count_if(
        seri.begin(), seri.end(), [esik](const Olcum& o) { return o.deger > esik; }));
}

// Değerleri ayıklayıp ortak özet fonksiyonuna gönderir.
inline Ozet ozet(const std::vector<Olcum>& seri) {
    std::vector<double> degerler;
    degerler.reserve(seri.size());
    for (const Olcum& o : seri) {
        degerler.push_back(o.deger);
    }
    return ozetle(degerler);
}

}  // namespace enerji

// ---- Mesafe modülü (metre) ----
namespace mesafe {

// Mesafe ölçümü: zaman damgası ve değer
struct Olcum {
    std::uint32_t zaman; // Saniye cinsinden zaman damgası
    double deger;        // Mesafe (metre)
};

// Örnek mesafe serisi üretir; değerler belirlenimlidir.
inline std::vector<Olcum> seriUret(std::size_t adet) {
    std::vector<Olcum> seri;
    seri.reserve(adet);
    for (std::size_t i = 0; i < adet; ++i) {
        const double deger = 25.0 + static_cast<double>((i * 12) % 18);
        seri.push_back({static_cast<std::uint32_t>(i * 60), deger});
    }
    return seri;
}

// Eşik değerini aşan mesafe ölçümlerini sayar.
inline std::size_t esikAsimi(const std::vector<Olcum>& seri, double esik) {
    return static_cast<std::size_t>(std::count_if(
        seri.begin(), seri.end(), [esik](const Olcum& o) { return o.deger > esik; }));
}

// Değerleri ayıklayıp ortak özet fonksiyonuna gönderir.
inline Ozet ozet(const std::vector<Olcum>& seri) {
    std::vector<double> degerler;
    degerler.reserve(seri.size());
    for (const Olcum& o : seri) {
        degerler.push_back(o.deger);
    }
    return ozetle(degerler);
}

}  // namespace mesafe

// ---- Nem modülü (yüzde) ----
namespace nem {

// Nem ölçümü: zaman damgası ve değer
struct Olcum {
    std::uint32_t zaman; // Saniye cinsinden zaman damgası
    double deger;        // Nem (yüzde)
};

// Örnek nem serisi üretir; değerler belirlenimlidir.
inline std::vector<Olcum> seriUret(std::size_t adet) {
    std::vector<Olcum> seri;
    seri.reserve(adet);
    for (std::size_t i = 0; i < adet; ++i) {
        const double deger = 28.0 + static_cast<double>((i * 13) % 19);
        seri.push_back({static_cast<std::uint32_t>(i * 60), deger});
    }
    return seri;
}

// Eşik değerini aşan nem ölçümlerini sayar.
inline std::size_t esikAsimi(const std::vector<Olcum>& seri, double esik) {
    return static_cast<std::size_t>(std::count_if(
        seri.begin(), seri.end(), [esik](const Olcum& o) { return o.deger > esik; }));
}

// Değerleri ayıklayıp ortak özet fonksiyonuna gönderir.
inline Ozet ozet(const std::vector<Olcum>& seri) {
    std::vector<double> degerler;
    degerler.reserve(seri.size());
    for (const Olcum& o : seri) {
        degerler.push_back(o.deger);
    }
    return ozetle(degerler);
}

}  // namespace nem

// ---- Basınç modülü (hPa) ----
namespace basinc {

// Basınç ölçümü: zaman damgası ve değer
struct Olcum {
    std::uint32_t zaman; // Saniye cinsinden zaman damgası
    double deger;        // Basınç (hPa)
};

// Örnek basınç serisi üretir; değerler belirlenimlidir.
inline std::vector<Olcum> seriUret(std::size_t adet) {
    std::vector<Olcum> seri;
    seri.reserve(adet);
    for (std::size_t i = 0; i < adet; ++i) {
        const double deger = 31.0 + static_cast<double>((i * 14) % 20);
        seri.push_back({static_cast<std::uint32_t>(i * 60), deger});
    }
    return seri;
}

// Eşik değerini aşan basınç ölçümlerini sayar.
inline std::size_t esikAsimi(const std::vector<Olcum>& seri, double esik) {
    return static_cast<std::size_t>(std::count_if(
        seri.begin(), seri.end(), [esik](const Olcum& o) { return o.deger > esik; }));
}

// Değerleri ayıklayıp ortak özet fonksiyonuna gönderir.
inline Ozet ozet(const std::vector<Olcum>& seri) {
    std::vector<double> degerler;
    degerler.reserve(seri.size());
    for (const Olcum& o : seri) {
        degerler.push_back(o.deger);
    }
    return ozetle(degerler);
}

}  // namespace basinc

// ---- Gelir modülü (lira) ----
namespace gelir {

// Gelir ölçümü: zaman damgası ve değer
struct Olcum {
    std::uint32_t zaman; // Saniye cinsinden zaman damgası
    double deger;        // Gelir (lira)
};

// Örnek gelir serisi üretir; değerler belirlenimlidir.
inline std::vector<Olcum> seriUret(std::size_t adet) {
    std::vector<Olcum> seri;
    seri.reserve(adet);
    for (std::size_t i = 0; i < adet; ++i) {
        const double deger = 34.0 + static_cast<double>((i * 15) % 21);
        seri.push_back({static_cast<std::uint32_t>(i * 60), deger});
    }
    return seri;
}

// Eşik değerini aşan gelir ölçümlerini sayar.
inline std::size_t esikAsimi(const std::vector<Olcum>& seri, double esik) {
    return static_cast<std::size_t>(std::count_if(
        seri.begin(), seri.end(), [esik](const Olcum& o) { return o.deger > esik; }));
}

// Değerleri ayıklayıp ortak özet fonksiyonuna gönderir.
inline Ozet ozet(const std::vector<Olcum>& seri) {
    std::vector<double> degerler;
    degerler.reserve(seri.size());
    for (const Olcum& o : seri) {
        degerler.push_back(o.deger);
    }
    return ozetle(degerler);
}

}  // namespace gelir

// ---- Süre modülü (saniye) ----
namespace sure {

// Süre ölçümü: zaman damgası ve değer
struct Olcum {
    std::uint32_t zaman; // Saniye cinsinden zaman damgası
    double deger;        // Süre (saniye)
};

// Örnek süre serisi üretir; değerler belirlenimlidir.
inline std::vector<Olcum> seriUret(std::size_t adet) {
    std::vector<Olcum> seri;
    seri.reserve(adet);
    for (std::size_t i = 0; i < adet; ++i) {
        const double deger = 37.0 + static_cast<double>((i * 16) % 22);
        seri.push_back({static_cast<std::uint32_t>(i * 60), deger});
    }
    return seri;
}

// Eşik değerini aşan süre ölçümlerini sayar.
inline std::size_t esikAsimi(const std::vector<Olcum>& seri, double esik) {
    return static_cast<std::size_t>(std::count_if(
        seri.begin(), seri.end(), [esik](const Olcum& o) { return o.deger > esik; }));
}

// Değerleri ayıklayıp ortak özet fonksiyonuna gönderir.
inline Ozet ozet(const std::vector<Olcum>& seri) {
    std::vector<double> degerler;
    degerler.reserve(seri.size());
    for (const Olcum& o : seri) {
        degerler.push_back(o.deger);
    }
    return ozetle(degerler);
}

}  // namespace sure

// ---- Ağırlık modülü (kg) ----
namespace agirlik {

// Ağırlık ölçümü: zaman damgası ve değer
struct Olcum {
    std::uint32_t zaman; // Saniye cinsinden zaman damgası
    double deger;        // Ağırlık (kg)
};

// Örnek ağırlık serisi üretir; değerler belirlenimlidir.
inline std::vector<Olcum> seriUret(std::size_t adet) {
    std::vector<Olcum> seri;
    seri.reserve(adet);
    for (std::size_t i = 0; i < adet; ++i) {
        const double deger = 40.0 + static_cast<double>((i * 17) % 23);
        seri.push_back({static_cast<std::uint32_t>(i * 60), deger});
    }
    return seri;
}

// Eşik değerini aşan ağırlık ölçümlerini sayar.
inline std::size_t esikAsimi(const std::vector<Olcum>& seri, double esik) {
    return static_cast<std::size_t>(std::count_if(
        seri.begin(), seri.end(), [esik](const Olcum& o) { return o.deger > esik; }));
}

// Değerleri ayıklayıp ortak özet fonksiyonuna gönderir.
inline Ozet ozet(const std::vector<Olcum>& seri) {
    std::vector<double> degerler;
    degerler.reserve(seri.size());
    for (const Olcum& o : seri) {
        degerler.push_back(o.deger);
    }
    return ozetle(degerler);
}

}  // namespace agirlik

}  // namespace praxbyte

// Tüm modülleri çalıştırır ve kısa bir rapor yazar.
int main() {
    using namespace praxbyte;
    std::size_t toplamAsim = 0; // Bütün modüllerdeki eşik aşımı
    {
        const auto seri = sicaklik::seriUret(24);
        const Ozet o = sicaklik::ozet(seri);
        toplamAsim += sicaklik::esikAsimi(seri, o.ortalama);
        std::cout << "Sıcaklık: ort " << o.ortalama << " derece\n";
    }
    {
        const auto seri = stok::seriUret(24);
        const Ozet o = stok::ozet(seri);
        toplamAsim += stok::esikAsimi(seri, o.ortalama);
        std::cout << "Stok: ort " << o.ortalama << " adet\n";
    }
    {
        const auto seri = hiz::seriUret(24);
        const Ozet o = hiz::ozet(seri);
        toplamAsim += hiz::esikAsimi(seri, o.ortalama);
        std::cout << "Hız: ort " << o.ortalama << " km/sa\n";
    }
    {
        const auto seri = puan::seriUret(24);
        const Ozet o = puan::ozet(seri);
        toplamAsim += puan::esikAsimi(seri, o.ortalama);
        std::cout << "Puan: ort " << o.ortalama << " puan\n";
    }
    {
        const auto seri = enerji::seriUret(24);
        const Ozet o = enerji::ozet(seri);
        toplamAsim += enerji::esikAsimi(seri, o.ortalama);
        std::cout << "Enerji: ort " << o.ortalama << " kWh\n";
    }
    {
        const auto seri = mesafe::seriUret(24);
        const Ozet o = mesafe::ozet(seri);
        toplamAsim += mesafe::esikAsimi(seri, o.ortalama);
        std::cout << "Mesafe: ort " << o.ortalama << " metre\n";
    }
    {
        const auto seri = nem::seriUret(24);
        const Ozet o = nem::ozet(seri);
        toplamAsim += nem::esikAsimi(seri, o.ortalama);
        std::cout << "Nem: ort " << o.ortalama << " yüzde\n";
    }
    {
        const auto seri = basinc::seriUret(24);
        const Ozet o = basinc::ozet(seri);
        toplamAsim += basinc::esikAsimi(seri, o.ortalama);
        std::cout << "Basınç: ort " << o.ortalama << " hPa\n";
    }
    {
        const auto seri = gelir::seriUret(24);
        const Ozet o = gelir::ozet(seri);
        toplamAsim += gelir::esikAsimi(seri, o.ortalama);
        std::cout << "Gelir: ort " << o.ortalama << " lira\n";
    }
    {
        const auto seri = sure::seriUret(24);
        const Ozet o = sure::ozet(seri);
        toplamAsim += sure::esikAsimi(seri, o.ortalama);
        std::cout << "Süre: ort " << o.ortalama << " saniye\n";
    }
    {
        const auto seri = agirlik::seriUret(24);
        const Ozet o = agirlik::ozet(seri);
        toplamAsim += agirlik::esikAsimi(seri, o.ortalama);
        std::cout << "Ağırlık: ort " << o.ortalama << " kg\n";
    }
    std::cout << "Toplam eşik aşımı: " << toplamAsim << '\n';
    return 0;
}
