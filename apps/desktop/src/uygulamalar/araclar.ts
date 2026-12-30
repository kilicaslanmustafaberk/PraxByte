/**
 * Uygulamaların kullandığı, derslerde ayrıca işlenmeyen C++ kitaplık araçları. Hangi çalışmada hangisinin
 * gösterileceği koddan bulunur; her örneği tools/egitim/uygulama-dogrula.mjs gerçek derleyicide çalıştırır.
 */
export interface Arac {
  ad: string;
  baslik: string;
  ne: string;
  /** main içine konunca tek başına çalışan kısa örnek. */
  ornek: string;
  cikti: string;
}

export const ARACLAR: Arac[] = [
  {
    ad: "std::fixed",
    baslik: "iomanip",
    ne: "Ondalıklı sayıyı üslü gösterime geçmeden, sabit sayıda ondalık basamakla yazdırır. Bir kez yazılınca sonraki sayılarda da sürer.",
    ornek: "std::cout << std::fixed << std::setprecision(1) << 2.0;",
    cikti: "2.0",
  },
  {
    ad: "std::setprecision",
    baslik: "iomanip",
    ne: "fixed ile birlikte noktadan sonraki basamak sayısını belirler. Yalnız görünüşü değiştirir; değişkendeki değer aynı kalır.",
    ornek: "std::cout << std::fixed << std::setprecision(2) << 3.14159;",
    cikti: "3.14",
  },
  {
    ad: "std::setw",
    baslik: "iomanip",
    ne: "Kendisinden sonra yazılan ilk değere en az bu kadar karakterlik yer ayırır. Etkisi yalnız o değer içindir.",
    ornek: "std::cout << '[' << std::setw(4) << 25 << ']';",
    cikti: "[  25]",
  },
  {
    ad: "std::setfill",
    baslik: "iomanip",
    ne: "setw ile ayrılan yerin boş kalan bölümünü hangi karakterin dolduracağını seçer. Seçim, değiştirilene kadar sürer.",
    ornek: "std::cout << std::setfill('0') << std::setw(2) << 5;",
    cikti: "05",
  },
  {
    ad: "std::llround",
    baslik: "cmath",
    ne: "En yakın tam sayıya yuvarlar ve sonucu long long olarak verir. Tam ortadaki değer sıfırdan uzağa yuvarlanır.",
    ornek: "std::cout << std::llround(2.5) << ' ' << std::llround(2.4);",
    cikti: "3 2",
  },
  {
    ad: "std::ceil",
    baslik: "cmath",
    ne: "Kendisinden küçük olmayan en küçük tam sayıya, yani yukarı yuvarlar. Sonucun türü yine ondalıklıdır.",
    ornek: "std::cout << std::ceil(2.1) << ' ' << std::ceil(3.0);",
    cikti: "3 3",
  },
  {
    ad: "std::min",
    baslik: "algorithm",
    ne: "İki değerden küçük olanı verir. İki değerin türü aynı olmalıdır.",
    ornek: "std::cout << std::min(120, 90);",
    cikti: "90",
  },
  {
    ad: "std::max",
    baslik: "algorithm",
    ne: "İki değerden büyük olanı verir. Sonucun sıfırın altına düşmesini önlemek için sık kullanılır.",
    ornek: "std::cout << std::max(0, 3 - 5);",
    cikti: "0",
  },
  {
    ad: "std::snprintf",
    baslik: "cstdio",
    ne: "Biçimlendirilmiş metni bir char dizisine yazar. İkinci değer dizinin boyutudur; uzun metin kesilir, dizinin dışına taşmaz.",
    ornek:
      'char b[8]; std::snprintf(b, sizeof b, "%d.%02d", 7, 5); std::cout << b;',
    cikti: "7.05",
  },
  {
    ad: "std::tie",
    baslik: "tuple",
    ne: "Birkaç değişkeni bir arada karşılaştırmayı sağlar. Önce ilk çifte bakılır; eşitse sıradakine geçilir.",
    ornek:
      "int a = 1, b = 5, c = 1, d = 7; std::cout << (std::tie(a, b) < std::tie(c, d));",
    cikti: "1",
  },
  {
    ad: "std::erase_if",
    baslik: "string",
    ne: "Koşula uyan öğeleri kapsayıcıdan siler. C++20 ile gelmiştir; vector ve map gibi türler için de vardır.",
    ornek:
      "std::string s = \"a1b2\"; std::erase_if(s, [](char c) { return c == '1'; }); std::cout << s;",
    cikti: "ab2",
  },
  {
    ad: "std::upper_bound",
    baslik: "algorithm",
    ne: "Sıralı aralıkta, verilen değerden büyük olan ilk öğenin yerini bulur. Böyle bir öğe yoksa aralığın sonunu verir.",
    ornek:
      "std::vector<int> v{1, 3, 3, 8}; std::cout << std::upper_bound(v.begin(), v.end(), 3) - v.begin();",
    cikti: "3",
  },
  {
    ad: "std::transform",
    baslik: "algorithm",
    ne: "Bir aralıktaki her öğeye aynı işlemi uygular ve sonuçları hedefe yazar. Hedef aynı aralık olabilir.",
    ornek:
      "std::vector<int> v{1, 2}; std::transform(v.begin(), v.end(), v.begin(), [](int x) { return x * 10; }); std::cout << v[0] << ' ' << v[1];",
    cikti: "10 20",
  },
  {
    ad: "std::stable_sort",
    baslik: "algorithm",
    ne: "Sıralar ve eşit sayılan öğelerin eski sırasını korur. std::sort bu konuda söz vermez.",
    ornek:
      "std::vector<int> v{21, 12, 11}; std::stable_sort(v.begin(), v.end(), [](int a, int b) { return a % 10 < b % 10; }); std::cout << v[0] << ' ' << v[1] << ' ' << v[2];",
    cikti: "21 11 12",
  },
  {
    ad: "std::equality_comparable",
    baslik: "concepts",
    ne: "Türün iki değeri == ile karşılaştırılabiliyorsa doğru olan hazır concept’tir.",
    ornek:
      "struct Bos {}; std::cout << std::equality_comparable<int> << std::equality_comparable<Bos>;",
    cikti: "10",
  },
  {
    ad: "std::streamsize",
    baslik: "ios",
    ne: "Okunacak ya da atlanacak karakter sayısını tutan işaretli tam sayı türüdür. En büyük değeri verilince ignore satırın tamamını atlar.",
    ornek: "std::streamsize n = 5; std::cout << n;",
    cikti: "5",
  },
  {
    ad: "std::minmax_element",
    baslik: "algorithm",
    ne: "En küçük ve en büyük öğenin yerini birlikte verir. Liste boşsa ikisi de end() olur.",
    ornek:
      "std::vector<int> v{4, 1, 7}; auto [a, b] = std::minmax_element(v.begin(), v.end()); std::cout << *a << ' ' << *b;",
    cikti: "1 7",
  },
];

/** Koddaki araçlar, sözlükteki sırayla. */
export const kullanilan = (kod: string[]): Arac[] => {
  const s = kod.join("\n");
  return ARACLAR.filter((a) => new RegExp(`${a.ad}\\b`).test(s));
};
