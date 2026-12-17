/**
 * Ders kataloğu. Yalnız başlık, özet ve yükleyici içerir; ders içeriği modül parçası olarak
 * ders açılınca yüklenir (Vite her dinamik içe aktarımı ayrı parçaya böler).
 * Kimlikler değişmez; sıra müfredattaki önerilen sıradır (egitim/mufredat/asm8086.json).
 */
import type { LessonContent } from "./types.ts";

export interface LessonMeta {
  id: string;
  course: { id: string; title: string };
  level: "Temel" | "Orta";
  module: { code: string; title: string };
  title: string;
  summary: string;
  load: () => Promise<LessonContent>;
}

type ModuleFile = { LESSONS: Record<string, LessonContent> };
const ASM = { id: "asm8086", title: "Assembly 8086" };

const MODULES: Record<string, () => Promise<ModuleFile>> = {
  A00: () => import("./asm8086/a00.ts"),
  A01: () => import("./asm8086/a01.ts"),
  A02: () => import("./asm8086/a02.ts"),
  A03: () => import("./asm8086/a03.ts"),
  A04: () => import("./asm8086/a04.ts"),
  A05: () => import("./asm8086/a05.ts"),
  A06: () => import("./asm8086/a06.ts"),
  A07: () => import("./asm8086/a07.ts"),
  A08: () => import("./asm8086/a08.ts"),
  A09: () => import("./asm8086/a09.ts"),
  B1: () => import("./asm8086/b1.ts"),
  B2: () => import("./asm8086/b2.ts"),
  A10: () => import("./asm8086/a10.ts"),
  A11: () => import("./asm8086/a11.ts"),
  B3: () => import("./asm8086/b3.ts"),
};

function lesson(
  level: LessonMeta["level"],
  code: string,
  moduleTitle: string,
  id: string,
  title: string,
  summary: string,
): LessonMeta {
  return {
    id,
    course: ASM,
    level,
    module: { code, title: moduleTitle },
    title,
    summary,
    async load() {
      const file = await (MODULES[code] as () => Promise<ModuleFile>)();
      const content = file.LESSONS[id];
      if (!content) throw new Error(`Ders bulunamadı: ${id}`);
      return content;
    },
  };
}

export const CATALOG: LessonMeta[] = [
  lesson(
    "Temel",
    "A00",
    "Başlangıç",
    "asm8086.a00-program-ve-islemci",
    "Program, işlemci ve komut",
    "Programın ne olduğunu, işlemci, bellek ve yazmacın görevlerini, makine kodu ile assembly arasındaki ilişkiyi öğren.",
  ),
  lesson(
    "Temel",
    "A00",
    "Başlangıç",
    "asm8086.a00-yurutme-sirasi",
    "Komutların sırayla yürütülmesi",
    "İşlemcinin bir komutu nasıl getirip çözdüğünü ve yürüttüğünü, IP yazmacının sıradaki komutu nasıl gösterdiğini öğren.",
  ),
  lesson(
    "Temel",
    "A00",
    "Başlangıç",
    "asm8086.a00-satir-yapisi",
    "Assembly satırının yapısı",
    "Bir satırdaki etiket, komut adı, işlenen ve yorumu ayır; NASM yönergelerini işlemci komutlarından ayırt et.",
  ),
  lesson(
    "Temel",
    "A00",
    "Başlangıç",
    "asm8086.a00-egitim-ortami",
    "Eğitim ortamı ve program iskeleti",
    "Çevirici, bağlayıcı, hata ayıklayıcı ve emülatörün görevlerini; bu uygulamanın neyi gösterip neyi göstermediğini öğren.",
  ),
  lesson(
    "Temel",
    "A01",
    "Sayılar ve veri",
    "asm8086.a01-bit-bayt-sozcuk",
    "Bit, bayt ve sözcük",
    "Verinin birimlerini, n bitle kaç değer yazılabildiğini ve bir değerin hangi birime sığdığını öğren.",
  ),
  lesson(
    "Temel",
    "A01",
    "Sayılar ve veri",
    "asm8086.a01-ikilik-onaltilik",
    "İkilik ve onaltılık sayılar",
    "Onluk, ikilik ve onaltılık arasında dönüşüm yap; NASM'de sayıların nasıl yazıldığını öğren.",
  ),
  lesson(
    "Temel",
    "A01",
    "Sayılar ve veri",
    "asm8086.a01-isaretli-isaretsiz",
    "İşaretli ve işaretsiz yorum",
    "Aynı bit dizisini işaretsiz ve ikiye tümleyen işaretli sayı olarak okumayı öğren.",
  ),
  lesson(
    "Temel",
    "A01",
    "Sayılar ve veri",
    "asm8086.a01-mantik-temeli",
    "Mantık işlemlerinin temeli",
    "VE, VEYA, ÖZEL VEYA ve DEĞİL işlemlerini bit bit hesapla; maske ile bit okumayı, açmayı ve kapatmayı öğren.",
  ),
  lesson(
    "Temel",
    "A02",
    "Yazmaçlar",
    "asm8086.a02-genel-yazmaclar",
    "Genel amaçlı yazmaçlar",
    "AX, BX, CX, DX ve 8 bitlik yarılarını, yazmaç ile bellek arasındaki farkı ve örtük kullanımları öğren.",
  ),
  lesson(
    "Temel",
    "A02",
    "Yazmaçlar",
    "asm8086.a02-isaretci-indis",
    "İşaretçi ve indis yazmaçları",
    "SP, BP, SI ve DI'nın görevlerini; yığının nasıl büyüdüğünü ve indislerin nasıl ilerlediğini öğren.",
  ),
  lesson(
    "Temel",
    "A02",
    "Yazmaçlar",
    "asm8086.a02-segment-ip-flags",
    "Segment yazmaçları, IP ve bayraklar",
    "CS, DS, SS, ES'nin, IP'nin ve FLAGS yazmacındaki bayrakların genel görevini öğren.",
  ),
  lesson(
    "Temel",
    "A03",
    "Veri aktarımı",
    "asm8086.01-mov",
    "MOV: hedef, kaynak ve kopyalama",
    "MOV ile bir değerin hedefe nasıl kopyalandığını, kaynağın neden değişmediğini ve satır sırasının neden önemli olduğunu öğren.",
  ),
  lesson(
    "Temel",
    "A03",
    "Veri aktarımı",
    "asm8086.a03-boyut",
    "8 ve 16 bitlik aktarım",
    "İşlenen boylarının neden uyuşması gerektiğini ve bir yarıya ya da bütüne yazmanın etkisini öğren.",
  ),
  lesson(
    "Temel",
    "A03",
    "Veri aktarımı",
    "asm8086.a03-gecersiz-bicimler",
    "Geçersiz MOV biçimleri",
    "Anlık değerin hedef olamayacağını, segment yazmaçlarının nasıl yükleneceğini ve geçersiz biçimleri tanımayı öğren.",
  ),
  lesson(
    "Temel",
    "A04",
    "Toplama ve bayraklar",
    "asm8086.a04-add",
    "ADD: toplama",
    "ADD komutunun toplamı hedefe nasıl yazdığını, kaynağın neden değişmediğini ve sığmayan toplamda ne olduğunu öğren.",
  ),
  lesson(
    "Temel",
    "A04",
    "Toplama ve bayraklar",
    "asm8086.a04-bayraklar",
    "Durum bayrakları",
    "Bir toplamadan sonra CF, ZF, SF, OF, AF ve PF bayraklarını bulmayı ve CF ile OF farkını öğren.",
  ),
  lesson(
    "Temel",
    "A05",
    "Çıkarma",
    "asm8086.a05-sub",
    "SUB ve ödünç",
    "SUB ile çıkarmayı, sıranın önemini, eksi sonucun nasıl saklandığını ve ödünç bayrağını öğren.",
  ),
  lesson(
    "Temel",
    "A05",
    "Çıkarma",
    "asm8086.a05-neg",
    "NEG ile işaret değiştirme",
    "NEG ile bir sayının eksisini almayı, ikiye tümleyeni ve NEG sonrası bayrakları öğren.",
  ),
  lesson(
    "Temel",
    "A06",
    "Bir artırma",
    "asm8086.a06-inc",
    "INC ve elde bayrağı",
    "INC ile sayaç artırmayı ve INC ile ADD … , 1 arasındaki CF farkını öğren.",
  ),
  lesson(
    "Temel",
    "A07",
    "Bir azaltma",
    "asm8086.a07-dec",
    "DEC ve sıfır geçişi",
    "DEC ile geri saymayı, sayaç 0'a inince ZF'yi ve sıfırın altına geçişi öğren.",
  ),
  lesson(
    "Temel",
    "B1",
    "Birleşik uygulama: Aktarım ve aritmetik",
    "asm8086.birlesik-aktarim-aritmetik",
    "Aktarım ve aritmetik bir arada",
    "MOV, ADD, SUB, NEG, INC ve DEC'i bayraklarla birlikte kullanan üç uygulama.",
  ),
  lesson(
    "Temel",
    "A08",
    "Koşullar",
    "asm8086.a08-cmp-test",
    "CMP ve TEST",
    "CMP ve TEST komutlarının sonucu saklamadan bayrakları nasıl ayarladığını, eşitlik, büyüklük ve bit sınamasını öğren.",
  ),
  lesson(
    "Temel",
    "A08",
    "Koşullar",
    "asm8086.a08-atlamalar",
    "JMP ve koşullu atlamalar",
    "Etiketleri, JMP'yi ve işaretli/işaretsiz karşılaştırma için doğru koşullu atlamayı seçmeyi öğren.",
  ),
  lesson(
    "Temel",
    "A08",
    "Koşullar",
    "asm8086.a08-karar-kaliplari",
    "Karar kalıpları",
    "Tek dallı ve iki dallı kararları karşılaştırma ve atlamalarla kurmayı öğren.",
  ),
  lesson(
    "Temel",
    "A09",
    "Döngüler",
    "asm8086.a09-loop",
    "LOOP ile sayaçlı döngü",
    "LOOP komutunun CX'i azaltıp sınamasını, gövdenin kaç kez çalıştığını ve CX = 0 tuzağını öğren.",
  ),
  lesson(
    "Temel",
    "A09",
    "Döngüler",
    "asm8086.a09-jcxz-loopx",
    "JCXZ, LOOPE ve LOOPNE",
    "Boş döngüyü JCXZ ile atlamayı, LOOPE/LOOPNE ile sayaç bitmeden durmayı öğren.",
  ),
  lesson(
    "Temel",
    "A09",
    "Döngüler",
    "asm8086.a09-dongu-kaliplari",
    "Döngü kalıpları",
    "Başta ve sonda sınanan döngüleri, LOOP'suz sayaçlı döngüyü ve sonsuz döngü hatalarını öğren.",
  ),
  lesson(
    "Temel",
    "B2",
    "Birleşik uygulama: Karar ve döngü",
    "asm8086.birlesik-karar-dongu",
    "Karar ve döngü bir arada",
    "Karşılaştırma, koşullu atlama ve döngü kalıplarını birlikte kullanan üç uygulama: sayma, çıkararak bölme, ortak bölen.",
  ),
  lesson(
    "Orta",
    "A10",
    "Bellek ve segmentler",
    "asm8086.a10-bellek-duzeni",
    "Bellek düzeni ve bayt sırası",
    "Sözcüklerin bellekte küçük uçlu saklanmasını, bellek dökümü okumayı ve tek/çift adresi öğren.",
  ),
  lesson(
    "Orta",
    "A10",
    "Bellek ve segmentler",
    "asm8086.a10-segment-ofset",
    "Segment ve ofset",
    "Fiziksel adresi segment × 16 + ofset olarak hesaplamayı, varsayılan segmentleri ve segment yazmaçlarını yüklemeyi öğren.",
  ),
  lesson(
    "Orta",
    "A10",
    "Bellek ve segmentler",
    "asm8086.a10-veri-tanimi",
    "Değişken ve dizi tanımlama",
    "DB, DW, TIMES, RESB ve EQU ile veri tanımlamayı ve verinin bellekteki yerleşimini öğren.",
  ),
  lesson(
    "Orta",
    "A11",
    "Adresleme",
    "asm8086.a11-adresleme-modlari",
    "Adresleme biçimleri",
    "Doğrudan, yazmaç dolaylı, tabanlı, indisli ve tabanlı-indisli adreslemeyi ve etkin adres hesabını öğren.",
  ),
  lesson(
    "Orta",
    "A11",
    "Adresleme",
    "asm8086.a11-bellek-mov",
    "Bellekle MOV ve kısıtları",
    "Bellek ile yazmaç arasında aktarımı, bellekten belleğe MOV olmadığını ve byte/word belirtecini öğren.",
  ),
  lesson(
    "Orta",
    "A11",
    "Adresleme",
    "asm8086.a11-lea",
    "LEA: adresi hesaplama",
    "Adres ile değer arasındaki farkı, LEA ile tablo adresi yüklemeyi ve bayrak bozmadan adres hesabını öğren.",
  ),
  lesson(
    "Orta",
    "A11",
    "Adresleme",
    "asm8086.a11-xchg",
    "XCHG: iki değeri takas etme",
    "XCHG ile yazmaç ve bellek takasını, geçici yazmaçla üç MOV takasını öğren.",
  ),
  lesson(
    "Orta",
    "A11",
    "Adresleme",
    "asm8086.a11-dizi-erisimi",
    "Dizilerde eleman erişimi",
    "n. öğenin adresini hesaplamayı ve diziyi döngüyle gezmeyi öğren.",
  ),
  lesson(
    "Orta",
    "A11",
    "Adresleme",
    "asm8086.a11-xlat",
    "XLAT: tablodan değer çevirme",
    "BX'in gösterdiği tablodan AL indisli baytı XLAT ile okumayı öğren.",
  ),
  lesson(
    "Orta",
    "A11",
    "Adresleme",
    "asm8086.a11-lds-les",
    "LDS ve LES: uzak işaretçi",
    "32 bitlik uzak işaretçiyi LDS ve LES ile segment ve ofset olarak yüklemeyi öğren.",
  ),
  lesson(
    "Orta",
    "B3",
    "Birleşik uygulama: Bellek ve adresleme",
    "asm8086.birlesik-bellek-adresleme",
    "Bellek ve adresleme bir arada",
    "Segment:ofset, dizi erişimi, XLAT ve döngüleri birlikte kullanan üç uygulama: dizi toplamı, en büyük öğe, sayıyı metne çevirme.",
  ),
];
