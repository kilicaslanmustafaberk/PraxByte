/**
 * Meslek rolleri (0.9.6): öğrenci önce işi, sonra görevi seçer. Görevler dört eğitimin çalışmalarında ve
 * web projelerinde durur; burada yalnız kimlikleri vardır. Birim testi hepsinin var olduğunu denetler.
 */
export interface Meslek {
  id: string;
  ad: string;
  ne: string;
  /** Görevlerin yapıldığı eğitim; "web" görevleri web laboratuvarındaki projelerdir. */
  egitim: "cpp" | "asm8086" | "tsql" | "javascript" | "python" | "c" | "web";
  gorevler: string[];
}
export const MESLEKLER: Meslek[] = [
  {
    id: "cpp",
    ad: "Junior C++ geliştiricisi",
    ne: "Çalışan bir programdaki hatayı bulur, kuralları koda ekler, değişikliğini sınar.",
    egitim: "cpp",
    gorevler: ["cpp.uygulama.is-desi", "cpp.uygulama.is-stok"],
  },
  {
    id: "analist",
    ad: "SQL veri analisti",
    ne: "Bir iş sorusunu sorguya çevirir, sonucun güvenilir olduğunu gösterir.",
    egitim: "tsql",
    gorevler: [
      "tsql.uygulama.is-sessiz-musteri",
      "tsql.uygulama.is-sisen-ciro",
    ],
  },
  {
    id: "veritabani",
    ad: "Veritabanı geliştiricisi",
    ne: "Tabloları ve kuralları kurar, bozuk veriyi kural eklenmeden önce bulur.",
    egitim: "tsql",
    gorevler: [
      "tsql.uygulama.is-tek-etkin-kart",
      "tsql.uygulama.is-kayip-tedarikci",
    ],
  },
  {
    id: "frontend",
    ad: "Frontend geliştiricisi",
    ne: "Sayfanın her ekranda okunmasını ve klavyeyle de kullanılmasını sağlar.",
    egitim: "web",
    gorevler: ["onarim", "urunler", "gezinme", "gosterge"],
  },
  {
    id: "javascript",
    ad: "JavaScript geliştiricisi",
    ne: "Sayfanın davranışını yazar: tarih, form ve veri işleri onun elindedir.",
    egitim: "javascript",
    gorevler: [
      "javascript.uygulama.is-randevu",
      "javascript.uygulama.is-kayit-formu",
    ],
  },
  {
    id: "gomulu",
    ad: "Gömülü sistem geliştiricisi",
    ne: "Sensörü okur, lambayı ve motoru yönetir. Buradaki kartlar sanal portlardır.",
    egitim: "asm8086",
    gorevler: [
      "asm8086.uygulama.is-trafik-lambasi",
      "asm8086.uygulama.is-soguk-depo",
      "asm8086.uygulama.is-sayac-paneli",
    ],
  },
  {
    id: "test",
    ad: "Yazılım test uzmanı",
    ne: "Hatanın saklandığı yeri arar, onu yakalayan sınamayı yazar.",
    egitim: "javascript",
    gorevler: [
      "javascript.uygulama.is-sinir-degerleri",
      "javascript.uygulama.is-kargo-sinamasi",
    ],
  },
  {
    id: "otomasyon",
    ad: "Python ile veri ve otomasyon",
    ne: "Elle yapılan raporu programa devreder, kaybolan ve yinelenen kaydı bulur.",
    egitim: "python",
    gorevler: [
      "python.uygulama.is-kayip-satis",
      "python.uygulama.is-tekrar-kayit",
      "python.uygulama.is-destek-raporu",
    ],
  },
  {
    id: "gomulu-c",
    ad: "C ile gömülü yazılım",
    ne: "Az bellekli kartların yazılımını düzeltir, gelen verinin sağlam olduğunu denetler. Ölçümler klavyeden gelir.",
    egitim: "c",
    gorevler: ["c.uygulama.is-olcum-tamponu", "c.uygulama.is-paket-denetimi"],
  },
];
