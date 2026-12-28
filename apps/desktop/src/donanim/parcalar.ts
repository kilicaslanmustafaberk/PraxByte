/**
 * Sanal donanım laboratuvarı (0128, ilk sürüm). Ürünler uydurmadır; soket, bellek türü ve boy gibi ölçütler gerçektir. Hesap ve
 * kurallar burada, ekran DonanimEkrani.tsx içindedir. Bilgisayara ve ayarlarına dokunulmaz, donanım okunmaz.
 */
import { cev } from "../dil/index.ts";

export type Yer =
  "anakart" | "islemci" | "ram" | "depolama" | "ekran" | "guc" | "kasa";
export interface Parca {
  id: string;
  yer: Yer;
  ad: string;
  soket?: string;
  ram?: "DDR4" | "DDR5";
  /** Anakartta M.2 yuvası; depolamada bağlantı biçimi. */
  m2?: boolean;
  /** İşlemcide yerleşik görüntü birimi. */
  goruntu?: boolean;
  /** En yüksek güç gereksinimi ya da güç kaynağının verebildiği, watt. */
  watt?: number;
  /** Ekran kartının ya da kasanın aldığı uzunluk, mm. */
  mm?: number;
  /** Ekran kartının istediği ya da güç kaynağındaki 8 iğneli PCIe uçları. */
  uc?: number;
  /** Anakart ya da kasanın aldığı en büyük anakart. */
  boy?: "Mini-ITX" | "Micro-ATX" | "ATX";
}
export const YERLER: readonly { yer: Yer; ad: string; ne: string }[] = [
  {
    yer: "anakart",
    ad: cev("Anakart"),
    ne: cev(
      "Bütün parçaların takıldığı kart. Hangi işlemcinin ve belleğin takılabileceğini o belirler.",
    ),
  },
  {
    yer: "islemci",
    ad: cev("İşlemci (CPU)"),
    ne: cev(
      "Programların komutlarını yürütür. Anakarttaki soketle aynı tipte olmalıdır.",
    ),
  },
  {
    yer: "ram",
    ad: cev("Bellek (RAM)"),
    ne: cev(
      "Çalışan programların verisini tutar; elektrik kesilince boşalır. DDR4 ve DDR5’in çentiği farklı yerdedir, birbirinin yuvasına girmez.",
    ),
  },
  {
    yer: "depolama",
    ad: cev("Depolama"),
    ne: cev(
      "Dosyaları ve işletim sistemini elektrik yokken de saklar. SSD’de hareketli parça yoktur, sabit diskte döner plaka vardır.",
    ),
  },
  {
    yer: "ekran",
    ad: cev("Ekran kartı (GPU)"),
    ne: cev(
      "Görüntüyü hesaplar. İşlemcide görüntü birimi varsa ayrı kart zorunlu değildir.",
    ),
  },
  {
    yer: "guc",
    ad: cev("Güç kaynağı (PSU)"),
    ne: cev(
      "Prizdeki gerilimi parçaların kullandığı düşük gerilimlere çevirir. Verebildiği güç watt ile yazılır.",
    ),
  },
  {
    yer: "kasa",
    ad: cev("Kasa"),
    ne: cev(
      "Parçaları taşır ve hava akışını sağlar. Anakartın boyuna ve ekran kartının uzunluğuna yetmelidir.",
    ),
  },
];
export const PARCALAR: readonly Parca[] = [
  {
    id: "ak-atx5",
    yer: "anakart",
    ad: cev("Anakart A · AM5 · DDR5 · ATX"),
    soket: "AM5",
    ram: "DDR5",
    m2: true,
    boy: "ATX",
  },
  {
    id: "ak-matx4",
    yer: "anakart",
    ad: cev("Anakart B · AM4 · DDR4 · Micro-ATX"),
    soket: "AM4",
    ram: "DDR4",
    m2: true,
    boy: "Micro-ATX",
  },
  {
    id: "ak-eski",
    yer: "anakart",
    ad: cev("Anakart C · AM4 · DDR4 · ATX · M.2 yok"),
    soket: "AM4",
    ram: "DDR4",
    m2: false,
    boy: "ATX",
  },
  {
    id: "is-am5",
    yer: "islemci",
    ad: cev("İşlemci A · AM5 · görüntü birimi var · 105 W"),
    soket: "AM5",
    goruntu: true,
    watt: 105,
  },
  {
    id: "is-am4",
    yer: "islemci",
    ad: cev("İşlemci B · AM4 · görüntü birimi yok · 95 W"),
    soket: "AM4",
    goruntu: false,
    watt: 95,
  },
  {
    id: "is-am4g",
    yer: "islemci",
    ad: cev("İşlemci C · AM4 · görüntü birimi var · 65 W"),
    soket: "AM4",
    goruntu: true,
    watt: 65,
  },
  {
    id: "ram-5",
    yer: "ram",
    ad: cev("Bellek A · DDR5 · 2 × 16 GB"),
    ram: "DDR5",
    watt: 10,
  },
  {
    id: "ram-4",
    yer: "ram",
    ad: cev("Bellek B · DDR4 · 2 × 8 GB"),
    ram: "DDR4",
    watt: 10,
  },
  {
    id: "dp-nvme",
    yer: "depolama",
    ad: cev("SSD · M.2 · 1 TB"),
    m2: true,
    watt: 10,
  },
  {
    id: "dp-sata",
    yer: "depolama",
    ad: cev("SSD · SATA kablolu · 1 TB"),
    m2: false,
    watt: 5,
  },
  { id: "ek-yok", yer: "ekran", ad: cev("Ayrı ekran kartı yok") },
  {
    id: "ek-orta",
    yer: "ekran",
    ad: cev("Ekran kartı A · 200 W · 245 mm · bir 8 iğneli uç"),
    goruntu: true,
    watt: 200,
    mm: 245,
    uc: 1,
  },
  {
    id: "ek-buyuk",
    yer: "ekran",
    ad: cev("Ekran kartı B · 320 W · 330 mm · üç 8 iğneli uç"),
    goruntu: true,
    watt: 320,
    mm: 330,
    uc: 3,
  },
  {
    id: "gk-450",
    yer: "guc",
    ad: cev("Güç kaynağı A · 450 W · bir PCIe ucu"),
    watt: 450,
    uc: 1,
  },
  {
    id: "gk-850",
    yer: "guc",
    ad: cev("Güç kaynağı B · 850 W · dört PCIe ucu"),
    watt: 850,
    uc: 4,
  },
  {
    id: "ks-kucuk",
    yer: "kasa",
    ad: cev("Kasa A · Micro-ATX · kart en çok 280 mm"),
    boy: "Micro-ATX",
    mm: 280,
  },
  {
    id: "ks-buyuk",
    yer: "kasa",
    ad: cev("Kasa B · ATX · kart en çok 380 mm"),
    boy: "ATX",
    mm: 380,
  },
];
export type Secim = Partial<Record<Yer, string>>;
export const bul = (s: Secim, yer: Yer): Parca | undefined =>
  PARCALAR.find((p) => p.id === s[yer] && p.yer === yer);

export interface Uyari {
  tur: "engel" | "dikkat";
  metin: string;
  yerler: Yer[];
}
const BOYLAR = ["Mini-ITX", "Micro-ATX", "ATX"];
/** Anakart, fan ve USB aygıtları için ayrılan pay, watt. */
export const DIGER_WATT = 50;
/** Parçaların en yüksek gereksinimlerinin toplamı; ölçüm değil, üst sınır tahminidir. */
export const toplamWatt = (s: Secim) =>
  DIGER_WATT +
  (["islemci", "ram", "depolama", "ekran"] as const).reduce(
    (t, y) => t + (bul(s, y)?.watt ?? 0),
    0,
  );
/** Seçilen parçaların birbirine uyumu; eksik parça ayrıca `eksikler` ile sorulur. */
export function uyum(s: Secim): Uyari[] {
  const l: Uyari[] = [];
  const [ak, is, ram, dp, ek, gk, ks] = (
    ["anakart", "islemci", "ram", "depolama", "ekran", "guc", "kasa"] as const
  ).map((y) => bul(s, y));
  const engel = (metin: string, ...yerler: Yer[]) =>
    l.push({ tur: "engel", metin, yerler });
  if (ak && is && ak.soket !== is.soket)
    engel(
      cev(
        "İşlemci {0} soketine göre yapılmış, anakartın soketi {1}. İşlemci yerine oturmaz.",
        is.soket ?? "",
        ak.soket ?? "",
      ),
      "anakart",
      "islemci",
    );
  if (ak && ram && ak.ram !== ram.ram)
    engel(
      cev(
        "Bellek {0}, anakartın yuvaları {1}. Çentikleri farklıdır; zorlamak yuvayı kırar.",
        ram.ram ?? "",
        ak.ram ?? "",
      ),
      "anakart",
      "ram",
    );
  if (ak && dp?.m2 && !ak.m2)
    engel(
      cev(
        "Bu SSD M.2 yuvasına takılır, anakartta M.2 yuvası yok. SATA kablolu bir disk seç.",
      ),
      "anakart",
      "depolama",
    );
  if (ak && ks && BOYLAR.indexOf(ak.boy ?? "") > BOYLAR.indexOf(ks.boy ?? ""))
    engel(
      cev(
        "Anakart {0} boyunda, kasa en çok {1} alır. Vida delikleri denk gelmez.",
        ak.boy ?? "",
        ks.boy ?? "",
      ),
      "anakart",
      "kasa",
    );
  if (ek?.mm && ks?.mm && ek.mm > ks.mm)
    engel(
      cev(
        "Ekran kartı {0} mm, kasada {1} mm yer var. Kart sığmaz.",
        ek.mm,
        ks.mm,
      ),
      "ekran",
      "kasa",
    );
  if (ek?.uc && gk && ek.uc > (gk.uc ?? 0))
    engel(
      cev(
        "Ekran kartı {0} güç ucu istiyor, güç kaynağında {1} tane var.",
        ek.uc,
        gk.uc ?? 0,
      ),
      "ekran",
      "guc",
    );
  if (is && ek && !is.goruntu && !ek.goruntu)
    engel(
      cev(
        "İşlemcide görüntü birimi yok, ayrı ekran kartı da seçilmedi. Bilgisayar açılsa bile ekrana görüntü gelmez.",
      ),
      "islemci",
      "ekran",
    );
  if (gk?.watt && (is || ek)) {
    const t = toplamWatt(s);
    if (t > gk.watt)
      engel(
        cev(
          "Parçalar en çok {0} W isteyebilir, güç kaynağı {1} W verebiliyor. Yük altında bilgisayar kapanır.",
          t,
          gk.watt,
        ),
        "guc",
      );
    else if (t > gk.watt * 0.8)
      l.push({
        tur: "dikkat",
        metin: cev(
          "Parçalar en çok {0} W isteyebilir; güç kaynağı {1} W. Yeter, ama ani yükler ve ileride eklenecek parça için pay azdır.",
          t,
          gk.watt,
        ),
        yerler: ["guc"],
      });
  }
  return l;
}
export const eksikler = (s: Secim): Yer[] =>
  YERLER.map((x) => x.yer).filter((y) => !bul(s, y));

export interface AcilisAdimi {
  ad: string;
  ne: string;
  durum: "tamam" | "durdu" | "gelmedi";
}
/** Güç düğmesinden işletim sistemine kadar olan sıra. Yanlış ya da eksik parçada nerede duracağı gösterilir. */
export function acilis(s: Secim): AcilisAdimi[] {
  const u = uyum(s).filter((x) => x.tur === "engel");
  const sorun = (...y: Yer[]) =>
    y.some((x) => !bul(s, x)) ||
    u.some((x) => x.yerler.every((z) => y.includes(z)));
  const l: [string, string, boolean][] = [
    [
      cev("Güç"),
      cev(
        "Güç kaynağı gerilimleri kararlı olunca anakarta “hazırım” işareti gönderir.",
      ),
      !sorun("guc", "anakart"),
    ],
    [
      cev("İşlemci"),
      cev(
        "İşlemci ilk komutlarını anakarttaki küçük bellekte duran UEFI yazılımından okur.",
      ),
      !sorun("anakart", "islemci"),
    ],
    [
      cev("Bellek denetimi"),
      cev(
        "UEFI belleği tanır ve ayarlar. Bu açılış sınamasına POST denir; bellek yoksa anakart ışık ya da bip ile bildirir.",
      ),
      !sorun("anakart", "ram"),
    ],
    [
      cev("Görüntü"),
      cev(
        "İşlemcideki ya da ayrı karttaki görüntü birimi başlatılır; ekranda ilk yazı belirir.",
      ),
      !!(
        bul(s, "ekran") &&
        (bul(s, "islemci")?.goruntu || bul(s, "ekran")?.goruntu)
      ) &&
        !sorun("islemci", "ekran") &&
        !sorun("ekran", "guc"),
    ],
    [
      cev("Disk"),
      cev(
        "UEFI, önyükleme sırasındaki ilk uygun diskte işletim sisteminin başlatıcısını arar.",
      ),
      !sorun("anakart", "depolama"),
    ],
    [
      cev("İşletim sistemi"),
      cev(
        "Başlatıcı çekirdeği belleğe yükler; bundan sonra denetim işletim sistemindedir.",
      ),
      true,
    ],
  ];
  let durdu = false;
  return l.map(([ad, ne, iyi]) => {
    if (durdu) return { ad, ne, durum: "gelmedi" };
    durdu = !iyi;
    return { ad, ne, durum: iyi ? "tamam" : "durdu" };
  });
}

export interface Ariza {
  id: string;
  ad: string;
  belirti: string;
  /** Öğrencinin yapabileceği denemeler ve sonuçları. */
  denemeler: { ad: string; sonuc: string; belirleyici?: boolean }[];
  secenekler: string[];
  dogru: number;
  neden: string;
}
export const ARIZALAR: readonly Ariza[] = [
  {
    id: "ram",
    ad: cev("Fanlar dönüyor, ekran boş"),
    belirti: cev(
      "Bilgisayar taşındıktan sonra açılıyor gibi: fanlar dönüyor, ama ekrana hiçbir yazı gelmiyor. Anakartta “DRAM” yazılı ışık yanık.",
    ),
    denemeler: [
      {
        ad: cev("Ekran kablosunu ve ekranın kaynağını denetle"),
        sonuc: cev("Kablo sağlam; ekran başka bilgisayarda çalışıyor."),
      },
      {
        ad: cev("Fişi çek, bellekleri çıkarıp yerine oturt"),
        sonuc: cev(
          "Bir modülün mandalı kapanmamıştı. Oturunca ekrana yazı geldi.",
        ),
        belirleyici: true,
      },
      {
        ad: cev("Diski sök"),
        sonuc: cev("Değişiklik yok; ışık hâlâ DRAM’da."),
      },
    ],
    secenekler: [
      cev("Bellek modülü yerinden çıkmış"),
      cev("İşletim sistemi bozulmuş"),
      cev("Güç kaynağı ölmüş"),
    ],
    dogru: 0,
    neden: cev(
      "Işık açılış sınamasının bellekte durduğunu söylüyordu. Fanlar döndüğü için güç vardı; ekrana hiç yazı gelmediği için sıra diske ve işletim sistemine gelmemişti.",
    ),
  },
  {
    id: "disk",
    ad: cev("“No bootable device” yazısı"),
    belirti: cev(
      "Bilgisayar açılıyor, üreticinin logosu görünüyor, sonra siyah ekranda “No bootable device found” yazıyor.",
    ),
    denemeler: [
      {
        ad: cev("UEFI ekranında disk listesine bak"),
        sonuc: cev("Listede hiç disk yok."),
        belirleyici: true,
      },
      { ad: cev("Belleği tek modülle dene"), sonuc: cev("Aynı yazı çıkıyor.") },
      {
        ad: cev("Fişi çek, diskin veri kablosuna bak"),
        sonuc: cev("SATA veri kablosu diskten çıkmış."),
        belirleyici: true,
      },
    ],
    secenekler: [
      cev("Ekran kartı arızalı"),
      cev("Diskin bağlantısı kopmuş"),
      cev("Bellek yanlış türde"),
    ],
    dogru: 1,
    neden: cev(
      "Logo göründüğüne göre işlemci, bellek ve görüntü çalışıyor. İleti “başlatılabilir aygıt bulunamadı” demektir; UEFI diski hiç görmediği için sorun dosyalarda değil, bağlantıda ya da diskin kendisindedir.",
    ),
  },
  {
    id: "isi",
    ad: cev("Oyunda on dakika sonra kapanıyor"),
    belirti: cev(
      "Bilgisayar masaüstünde saatlerce sorunsuz. Ağır bir program açılınca fanlar hızlanıyor ve yaklaşık on dakika sonra birden kapanıyor.",
    ),
    denemeler: [
      {
        ad: cev("Sıcaklık izleme programıyla bak"),
        sonuc: cev(
          "İşlemci boşta 48 °C; yük altında 100 °C’ye çıkıp orada kapanıyor.",
        ),
        belirleyici: true,
      },
      {
        ad: cev("Fişi çek, soğutucuya bak"),
        sonuc: cev("Petek toz dolu, soğutucunun iki vidası gevşek."),
        belirleyici: true,
      },
      {
        ad: cev("Diskte boş yer denetle"),
        sonuc: cev("Yarısı boş; sorun değişmiyor."),
      },
    ],
    secenekler: [
      cev("İşlemci soğutulamıyor"),
      cev("Diskte yer kalmamış"),
      cev("Klavye sürücüsü eski"),
    ],
    dogru: 0,
    neden: cev(
      "Kapanma yükle ve sıcaklıkla birlikte geliyor. İşlemci kendini korumak için sınır sıcaklıkta kapanır. Ani kapanmayı yetersiz güç kaynağı da yapabilir; onu burada ölçülen 100 °C eliyor.",
    ),
  },
  {
    id: "guc",
    ad: cev("Düğmeye basınca hiçbir şey olmuyor"),
    belirti: cev("Ne ışık yanıyor ne fan dönüyor. Dün çalışıyordu."),
    denemeler: [
      {
        ad: cev("Prizi başka aygıtla dene"),
        sonuc: cev("Masa lambası aynı prizde yanıyor."),
      },
      {
        ad: cev("Güç kaynağının arkasındaki anahtara bak"),
        sonuc: cev("Anahtar “O” konumunda. “I” yapınca bilgisayar açıldı."),
        belirleyici: true,
      },
      { ad: cev("Belleği değiştir"), sonuc: cev("Hâlâ hiçbir ışık yok.") },
    ],
    secenekler: [
      cev("Bellek arızalı"),
      cev("Ekran kartı arızalı"),
      cev("Güç anakarta ulaşmıyor"),
    ],
    dogru: 2,
    neden: cev(
      "Hiç ışık ve ses yoksa sıra ilk adımda, güçte durmuştur. Parça sökmeden önce priz, kablo ve anahtar denetlenir: en kolay ve en ucuz denemeler önce yapılır.",
    ),
  },
];
