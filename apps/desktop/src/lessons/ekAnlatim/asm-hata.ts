/** İki hatası olan Assembly derslerinin üçüncü sık yapılan hatası (0.9.4): [hata, neden yapılır, doğrusu]. */
export const HATA: Record<string, [string, string, string][]> = {
  "asm8086.a00-program-ve-islemci": [
    [
      "Bir komutun birden çok işi kendiliğinden yapacağını beklemek",
      "C++’ta tek satır birkaç işlem yapabilir.",
      "MOV yalnız kopyalar, ADD yalnız toplar. “İki sayıyı topla ve sakla” gibi bir işi, her biri tek adım olan komutlara böl.",
    ],
  ],
  "asm8086.a00-yurutme-sirasi": [
    [
      "Program bitince işlemcinin kendiliğinden duracağını sanmak",
      "C++ programı main bitince sona erer.",
      "İşlemci sıradaki baytı da komut olarak okur. Programın sonuna HLT koy ya da denetimi işletim sistemine geri ver.",
    ],
  ],
  "asm8086.a00-egitim-ortami": [
    [
      "Kodu değiştirip yeniden derlemeden adımlamaya devam etmek",
      "Ekrandaki metin değiştiği için programın da değiştiği düşünülür.",
      "Çalışan, en son çevrilen programdır. Her değişiklikten sonra yeniden derle, sonra baştan adımla.",
    ],
  ],
  "asm8086.birlesik-aktarim-aritmetik": [
    [
      "Ara sonucu saklamadan aynı yazmaçta yeni hesaba başlamak",
      "Değer biraz önce oradaydı.",
      "MOV ve ADD hedefin eski değerini siler. İleride gerekecek sonucu başka bir yazmaca kopyala; hangi yazmaçta ne olduğunu yorumla yaz.",
    ],
  ],
  "asm8086.a10-bellek-duzeni": [
    [
      "Sözcük dizisinde sonraki elemana 1 ekleyerek geçmek",
      "Sıradaki eleman “bir sonraki”dir.",
      "Her adres bir bayttır ve sözcük iki bayt kaplar. 1 eklersen bir elemanın üst baytı ile sonrakinin alt baytını birlikte okursun; 2 ekle.",
    ],
  ],
  "asm8086.a11-lea": [
    [
      "LEA ile her toplamı yapabileceğini sanmak: LEA AX, [CX+DX]",
      "LEA yalnız hesap yaptığı için her yazmaç uygun görünür.",
      "Köşeli ayraç içi yine geçerli bir 8086 adresi olmalıdır: BX ya da BP, SI ya da DI ve bir sabit. CX ile DX için ADD kullan.",
    ],
  ],
  "asm8086.a11-xchg": [
    [
      "İki bellek hücresini tek XCHG ile değiştirmek: XCHG [a], [b]",
      "Takas iki yer arasındadır.",
      "8086’da bir komut en çok bir bellek işleneni alır. Birini yazmaca al, ötekiyle XCHG yap, sonra yazmacı ilk hücreye yaz.",
    ],
  ],
  "asm8086.a11-xlat": [
    [
      "Tablodan büyük bir indisle XLAT kullanmak",
      "Tablo dışında bir değer gelirse hata çıkması beklenir.",
      "XLAT sınır denetlemez; tablodan sonraki bayt neyse onu AL’ye koyar. İndisi önce CMP ile denetle.",
    ],
  ],
  "asm8086.a11-lds-les": [
    [
      "LES’i yalnız ofseti yüklemek için kullanmak",
      "Hedef olarak tek yazmaç yazılır.",
      "LES DI, [p] dört bayt okur ve ES’yi de değiştirir. Yalnız ofset gerekiyorsa MOV DI, [p] yeter.",
    ],
  ],
  "asm8086.birlesik-bellek-adresleme": [
    [
      "Döngü sayacını eleman yerine bayt sayısıyla kurmak",
      "Dizinin uzunluğu bayt olarak ölçülmüştür.",
      "Beş sözcük on bayttır. CX’e 10 yazarsan döngü dizinin iki katı kadar ilerler ve başka verileri de işler. Bayt sayısını eleman boyuna böl.",
    ],
  ],
  "asm8086.birlesik-bit-genis": [
    [
      "32 bitlik kaydırmada iki sözcüğü de SHL ile kaydırmak",
      "İki yarı da aynı yöne kayar.",
      "SHL, CF’deki biti içeri almaz; alt sözcükten taşan bit kaybolur. Üst sözcükte RCL kullan.",
    ],
  ],
  "asm8086.a16-hizmet": [
    [
      "Hizmetten sonra bütün yazmaçların aynı kaldığını varsaymak",
      "Çağrı yalnız ekrana yazıyor gibi görünür.",
      "Hizmet, sonucu ya da durum bilgisini bir yazmaca yazabilir. Çağrıdan sonra gereken değeri önceden sakla ve hizmetin açıklamasında hangi yazmaçların değiştiğine bak.",
    ],
  ],
  "asm8086.birlesik-ileri": [
    [
      "Kesme yordamını RET ile bitirmek",
      "CALL ile çağrılan yordamlar RET ile biter.",
      "INT yığına bayrakları, CS’yi ve IP’yi koyar; RET yalnız IP’yi alır ve yığın bozulur. IRET üçünü de geri yükler.",
    ],
  ],
};
