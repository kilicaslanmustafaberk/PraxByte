/** J00 Başlangıç: JavaScript nedir, ilk program, konsol. */
import {
  bolum,
  ders,
  dersler,
  int,
  js,
  mdn,
  pick,
  rehber,
  tablo,
} from "./ortak.ts";

export const LESSONS = dersler(
  ders("j00-javascript-nedir", {
    neden:
      "JavaScript web sayfalarını etkileşimli yapan programlama dilidir. Bir düğmeye basınca listenin değişmesi, formun gönderilmeden denetlenmesi bu dille yazılır. Kodun nerede çalıştığını bilmek, neyin dilden neyin tarayıcıdan geldiğini ayırmanı sağlar.",
    nerede:
      "Tarayıcıda çalışan sayfalarda, Node.js ile yazılan sunucularda, masaüstü ve telefon uygulamalarında kullanılır.",
    hedefler: [
      "JavaScript dilini, onu çalıştıran motoru ve tarayıcıyı birbirinden ayırır.",
      "HTML, CSS ve JavaScript'in görevlerini söyler.",
    ],
    on: [],
    sure: 20,
    zorluk: 1,
    giris: [
      bolum(
        "Dil, motor ve ortam",
        [
          "JavaScript bir dildir: kuralları ECMAScript standardında yazılıdır. Yazdığın metni okuyup çalıştıran programa motor denir. Chrome ve Edge'de V8, Firefox'ta SpiderMonkey, bu uygulamada QuickJS çalışır.",
          "Motoru içine alan programa ortam denir. Tarayıcı bir ortamdır ve motora ek araçlar verir: sayfaya ulaşan document, süre bekleyen setTimeout, veri isteyen fetch. Bunlar dilin değil, ortamın parçasıdır.",
          "Aşağıdaki program yalnız dilin kendisini ve konsolu kullanır; bu yüzden tarayıcıda, Node.js'te ve burada aynı sonucu verir.",
        ],
        `
        const dil = 'JavaScript';
        const yil = 1995;
        console.log(dil, yil + ' yılında ortaya çıktı');
        `,
        "JavaScript 1995 yılında ortaya çıktı",
      ),
      bolum(
        "Üç dil, üç görev",
        "Bir web sayfasını üç dil birlikte oluşturur. HTML içeriği, CSS görünüşü, JavaScript ise davranışı anlatır. Aşağıdaki örnekte sayfa HTML ile hazır gelir, JavaScript yalnız başlığın metnini değiştirir.",
        `
        const baslik = document.querySelector('#baslik');
        console.log('Önce:', baslik.textContent);
        baslik.textContent = 'Hoş geldin';
        console.log('Sonra:', baslik.textContent);
        `,
        `
        Önce: Merhaba
        Sonra: Hoş geldin
        `,
        { html: '<h1 id="baslik">Merhaba</h1>\n<p>Bu paragraf değişmez.</p>' },
      ),
    ],
    ayrinti: [
      bolum(
        "Bir ad dilden mi, ortamdan mı?",
        "typeof işleci, bir adın tanımlı olup olmadığını hata vermeden gösterir. Array ve Math her motorda vardır. document yalnız sayfası olan ortamlarda, process ise yalnız Node.js'te bulunur.",
        `
        console.log(typeof Math);
        console.log(typeof document);
        console.log(typeof process);
        `,
        `
        object
        object
        undefined
        `,
        {
          not: "Çıktı tarayıcı için geçerlidir. Aynı program Node.js'te ikinci satırda undefined, üçüncü satırda object yazar.",
        },
      ),
      bolum(
        "Java ile ilgisi var mı?",
        "Adları benzer ama iki ayrı dildir. Kuralları, çalışma biçimleri ve kullanım yerleri farklıdır. Java bilmek JavaScript öğrenmek için gerekmez.",
      ),
      bolum(
        "C++ ile farkı",
        "C++ programı önce derlenir, ortaya çalıştırılabilir bir dosya çıkar. JavaScript kaynağı ise doğrudan motora verilir; motor onu çalışırken makine koduna çevirebilir. Değişkenlerin türünü yazmazsın ve belleği elle geri vermezsin; kullanılmayan nesneleri motor temizler.",
        undefined,
        undefined,
        tablo(
          ["", "C++", "JavaScript"],
          ["Çalıştırma", "Önce derlenir", "Motor kaynağı doğrudan alır"],
          ["Tür", "Yazılır: int adet", "Değerden gelir: let adet"],
          ["Bellek", "Nesnenin ömrünü sen yönetirsin", "Motor temizler"],
          ["Giriş noktası", "main fonksiyonu", "Dosyanın ilk satırı"],
        ),
      ),
    ],
    terimler: [
      [
        "motor",
        "JavaScript engine",
        "JavaScript kodunu okuyup çalıştıran program.",
      ],
      [
        "çalışma ortamı",
        "runtime environment",
        "Motoru içine alan ve ona ek araçlar veren program; örneğin tarayıcı.",
      ],
      [
        "ECMAScript",
        "ECMAScript",
        "JavaScript dilinin kurallarını yazan standardın adı.",
      ],
    ],
    hatalar: [
      [
        "document'i Node.js'te kullanmaya çalışmak",
        "document dilin değil tarayıcının verdiği bir nesnedir; Node.js'te sayfa yoktur.",
        "Sayfayla ilgili kodu tarayıcıda çalıştır.",
      ],
      [
        "JavaScript'i Java'nın kısa adı sanmak",
        "Adlar tarihsel nedenlerle benzer; diller farklıdır.",
        "Kaynak ararken “JavaScript” sözcüğünü tam yaz.",
      ],
    ],
    gercek: [
      "Alışveriş sitesinde sepete ürün ekleyince sayfa yenilenmeden toplam değişir. Toplamı hesaplayan ve sayfaya yazan kod JavaScript'tir.",
      "Kayıt formunda parolanın kısa olduğunu daha göndermeden söyleyen denetim tarayıcıda çalışan JavaScript'tir.",
    ],
    kavram: [
      {
        s: "Chrome içindeki V8'in görevi nedir?",
        d: "JavaScript kodunu okuyup çalıştırmak",
        y: {
          "Sayfanın renklerini belirlemek": "Görünüşü CSS belirler.",
          "Web adresini bulmak": "Bu, tarayıcının ağ bölümünün işidir.",
          "HTML dosyasını yazmak": "HTML'yi geliştirici ya da sunucu yazar.",
        },
        n: "V8 bir JavaScript motorudur: kaynağı okur, çevirir ve çalıştırır.",
        i: "Motor sözcüğünü düşün: kodu ne yapar?",
      },
      {
        s: "Hangisi dilin kendisinden değil, tarayıcıdan gelir?",
        d: "document",
        y: {
          if: "if dilin anahtar sözcüğüdür.",
          Math: "Math her motorda bulunan yerleşik bir nesnedir.",
          let: "let dilin değişken tanımlama sözcüğüdür.",
        },
        n: "document sayfayı temsil eder; sayfası olmayan ortamlarda bulunmaz.",
        i: "Hangisi bir web sayfası olmadan anlamsızdır?",
      },
      {
        s: "Bir düğmeye basınca listeye satır eklenmesini hangi dil sağlar?",
        d: "JavaScript",
        y: {
          HTML: "HTML sayfanın başlangıçtaki içeriğini anlatır, olaylara tepki vermez.",
          CSS: "CSS görünüşü belirler; yeni içerik oluşturmaz.",
        },
        n: "Davranış, yani bir olaya karşılık verme JavaScript'in görevidir.",
        i: "İçerik, görünüş ve davranıştan hangisi soruluyor?",
      },
    ],
    cikti: [
      (r) => {
        const [a, b] = pick(r, [
          ["HTML", "içerik"],
          ["CSS", "görünüş"],
          ["JavaScript", "davranış"],
        ]);
        return {
          k: `
          const dil = '${a}';
          console.log(dil);
          console.log('görevi:', '${b}');
          `,
          c: `
          ${a}
          görevi: ${b}
          `,
          n: "Her console.log yeni bir satır yazar. Virgülle ayrılan değerlerin arasına bir boşluk konur.",
          i: "İki console.log var; kaç satır oluşur?",
          t: [[`${a} görevi: ${b}`, "Her console.log kendi satırına yazar."]],
        };
      },
      (r) => {
        const y = int(r, 2020, 2026);
        return {
          k: `
          const cikis = 1995;
          const simdi = ${y};
          console.log(simdi - cikis);
          `,
          c: String(y - 1995),
          n: `${y} - 1995 işleminin sonucu ${y - 1995} yazılır.`,
          i: "Konsola işlemin sonucu yazılır, işlemin kendisi değil.",
          t: [
            [
              `${y} - 1995`,
              "Tırnak içinde olmayan işlem hesaplanır; sonucu yazılır.",
            ],
          ],
        };
      },
      {
        k: `
        console.log(typeof Math);
        console.log(typeof olmayanAd);
        `,
        c: `
        object
        undefined
        `,
        n: "Math yerleşik bir nesnedir. Tanımsız ad typeof ile sorulunca hata oluşmaz, undefined yazılır.",
        i: "typeof sonucu bir türün adıdır.",
      },
    ],
    bosluk: [
      {
        s: "Programın 'Merhaba' yazması için boşluğu tamamla.",
        k: "console.___('Merhaba');",
        a: [["log"]],
        c: "Merhaba",
        n: "console nesnesinin log metodu verilen değeri konsola yazar.",
        i: "Kayıt anlamına gelen üç harfli İngilizce sözcük.",
        t: [
          [
            0,
            ["print", "write"],
            "Bu ad başka dillerde kullanılır; konsol nesnesinde metodun adı log.",
          ],
        ],
      },
      {
        s: "Değerin türünün adını yazdır.",
        k: "console.log(___ 'metin');",
        a: [["typeof"]],
        c: "string",
        n: "typeof işleci sağındaki değerin tür adını verir.",
        i: "“…'in türü” anlamına gelen işleç.",
      },
      {
        s: "Başlığın metnini değiştiren özelliği yaz. (Sayfada id değeri baslik olan bir öğe var.)",
        k: `
        const kutu = { ad: 'JavaScript', yil: 1995 };
        console.log(kutu.___);
        `,
        a: [["yil"]],
        c: "1995",
        n: "Noktadan sonra özelliğin adı yazılır; kutu.yil değeri 1995'tir.",
        i: "Çıktı 1995 olmalı; bu değer hangi adla duruyor?",
      },
    ],
    kaynaklar: [
      mdn(
        "Learn_web_development/Core/Scripting/What_is_JavaScript",
        "What is JavaScript?",
      ),
      rehber("Introduction", "Introduction"),
    ],
  }),

  ders("j00-ilk-program", {
    neden:
      "Program, bilgisayara sırayla verilen talimatlardan oluşur. İlk programı satır satır okumak, sonraki bütün derslerde kodu nasıl izleyeceğini gösterir.",
    nerede:
      "Küçük hesaplarda, bir fikri denerken ve hata ararken birkaç satırlık programlar yazılır. Tarayıcının konsolu ve bu uygulamanın laboratuvarı bunun içindir.",
    hedefler: [
      "Birkaç satırlık bir program yazıp çalıştırır.",
      "Deyim, yorum ve yazım hatasını tanır.",
    ],
    on: ["j00-javascript-nedir"],
    sure: 20,
    zorluk: 1,
    giris: [
      bolum(
        "Satırlar yukarıdan aşağıya çalışır",
        [
          "Aşağıdaki program üç iş yapar: bir fiyatı saklar, bir adedi saklar, ikisini çarpıp yazar. Motor satırları yazıldıkları sırada çalıştırır.",
          "const bir değere ad verir. console.log parantez içindeki değeri konsola yazar. Her talimata deyim denir ve sonuna noktalı virgül konur.",
        ],
        `
        const fiyat = 45;
        const adet = 3;
        console.log(fiyat * adet);
        `,
        "135",
      ),
      bolum(
        "Metin ve sayı farklıdır",
        "Tırnak içindeki yazı olduğu gibi kalır. Tırnaksız 5 + 3 ise hesaplanır. Tek tırnak ile çift tırnak arasında fark yoktur; açtığın tırnakla kapatman yeter.",
        `
        console.log('5 + 3');
        console.log(5 + 3);
        console.log("Ankara'da hava 7 derece");
        `,
        `
        5 + 3
        8
        Ankara'da hava 7 derece
        `,
      ),
      bolum(
        "Yorumlar",
        "// işaretinden satır sonuna kadar olan bölüm motor için yoktur; okuyan insan içindir. Birden çok satır için /* ile */ kullanılır. İyi yorum kodun ne yaptığını değil, neden öyle yapıldığını söyler.",
        `
        // Kargo 200 liranın üstünde ücretsiz
        const tutar = 250;
        /* console.log('Bu satır
           çalışmaz'); */
        console.log(tutar);
        `,
        "250",
      ),
    ],
    ayrinti: [
      bolum(
        "Yazım hatası varsa program hiç başlamaz",
        "Motor önce dosyanın tamamını okur. Kapanmayan bir parantez ya da tırnak varsa hiçbir satır çalışmaz; üstteki doğru satırların çıktısı da görünmez. Bu örneği çalıştırınca hata açıklamasını ve satırını göreceksin.",
        `
        console.log('başladı');
        console.log('bitti';
        `,
        "",
        { hata: "SyntaxError", compileError: true },
      ),
      bolum(
        "Çalışırken oluşan hata",
        "Yazımı doğru olan bir program çalışırken durabilir. O zaman hatadan önceki satırlar çalışmış, sonrakiler çalışmamış olur.",
        `
        console.log('başladı');
        console.log(tutarr);
        console.log('bitti');
        `,
        "başladı",
        {
          hata: "tutarr is not defined",
          not: "tutarr adıyla bir değişken yok; program ikinci satırda durur.",
        },
      ),
      bolum(
        "Noktalı virgül zorunlu mu?",
        "Motor çoğu satırın sonuna eksik noktalı virgülü kendisi ekler. Yine de parantez ya da köşeli ayraçla başlayan bir satırda yanlış yere bağlanabilir. Derslerde her deyimin sonuna yazıyoruz; böylece istisnaları ezberlemen gerekmez.",
      ),
    ],
    terimler: [
      ["deyim", "statement", "Motorun yürüttüğü tek bir talimat."],
      ["yorum", "comment", "Motorun atladığı, insan için yazılan açıklama."],
      [
        "yazım hatası",
        "syntax error",
        "Kodun dilin kurallarına uymaması; program hiç başlamaz.",
      ],
    ],
    hatalar: [
      [
        "Console.log yazmak",
        "JavaScript büyük ve küçük harfi ayırır; Console diye bir nesne yoktur.",
        "console.log yaz.",
      ],
      [
        "Metni tırnaksız yazmak: console.log(Merhaba)",
        "Tırnaksız sözcük değişken adı sayılır ve “Merhaba is not defined” hatası oluşur.",
        "console.log('Merhaba') yaz.",
      ],
    ],
    gercek: [
      "Kasadaki toplamı denetlemek için konsola 3 * 45 + 2 * 15 yazmak, hesap makinesi açmaktan hızlıdır.",
      "Geliştiriciler bir işlevin sonucunu anlamak için önce birkaç satırlık deneme programı yazar.",
    ],
    kavram: [
      {
        s: "Hangi satır 8 yazar?",
        d: "console.log(5 + 3);",
        y: {
          "console.log('5 + 3');":
            "Tırnak içindeki işlem hesaplanmaz, olduğu gibi yazılır.",
          "// console.log(5 + 3);": "Yorum satırı çalışmaz.",
          "Console.log(5 + 3);":
            "Console diye bir ad yok; büyük harf hataya yol açar.",
        },
        n: "Tırnaksız işlem hesaplanır ve sonucu yazılır.",
        i: "Tırnaklara, yorum işaretine ve büyük harfe bak.",
      },
      {
        s: "İkinci satırda kapanmayan bir parantez var. Program çalıştırılınca ne olur?",
        k: `
        console.log('A');
        console.log('B';
        console.log('C');
        `,
        d: "Hiçbir satır çalışmaz",
        y: {
          "A yazılır, sonra durur":
            "Yazım hatası dosya okunurken bulunur; ilk satır da çalışmaz.",
          "A ve C yazılır": "Motor hatalı satırı atlamaz.",
        },
        n: "Motor dosyayı önce okur; yazım hatası varsa çalıştırmaya hiç başlamaz.",
        i: "Hata program çalışırken mi, okunurken mi bulunur?",
      },
      {
        s: "Yorum satırı ne işe yarar?",
        d: "Kodu okuyan insana açıklama yapar",
        y: {
          "Programı hızlandırır": "Motor yorumu atlar; hıza etkisi yoktur.",
          "Konsola açıklama yazar":
            "Konsola yalnız console.log gibi çağrılar yazar.",
        },
        n: "Yorumlar çalıştırılmaz; kodu daha sonra okuyacak kişi içindir.",
        i: "Motor // işaretinden sonrasını okur mu?",
      },
    ],
    cikti: [
      (r) => {
        const f = int(r, 2, 9) * 5;
        const a = int(r, 2, 6);
        return {
          k: `
          const fiyat = ${f};
          const adet = ${a};
          console.log('Toplam');
          console.log(fiyat * adet);
          `,
          c: `
          Toplam
          ${f * a}
          `,
          n: `İlk satır metni olduğu gibi, ikincisi ${f} * ${a} işleminin sonucunu yazar.`,
          i: "Tırnaklı olan aynen, tırnaksız olan hesaplanarak yazılır.",
          t: [[`Toplam ${f * a}`, "İki ayrı console.log iki satır oluşturur."]],
        };
      },
      (r) => {
        const a = int(r, 2, 9);
        const b = int(r, 2, 9);
        return {
          k: `
          console.log('${a} + ${b}');
          // console.log('ara');
          console.log(${a} + ${b});
          `,
          c: `
          ${a} + ${b}
          ${a + b}
          `,
          n: "Tırnak içindeki yazı hesaplanmaz. Yorum satırı çalışmaz.",
          i: "Ortadaki satır // ile başlıyor.",
          t: [
            [
              `${a + b}\n${a + b}`,
              "İlk satırda işlem tırnak içinde; olduğu gibi yazılır.",
            ],
            [
              `${a} + ${b}\nara\n${a + b}`,
              "// ile başlayan satır yorumdur ve çalışmaz.",
            ],
          ],
        };
      },
      (r) => {
        const s = pick(r, ["İzmir", "Bursa", "Van"]);
        return {
          k: `
          const sehir = '${s}';
          console.log('sehir');
          console.log(sehir);
          `,
          c: `
          sehir
          ${s}
          `,
          n: "Tırnaklı 'sehir' bir metindir. Tırnaksız sehir ise değişkenin değerini verir.",
          i: "İki satırdan yalnız birinde tırnak var.",
          t: [
            [
              `${s}\n${s}`,
              "'sehir' tırnak içinde olduğu için değişken değil, düz metindir.",
            ],
          ],
        };
      },
    ],
    bosluk: [
      (r) => {
        const a = int(r, 3, 9);
        const b = int(r, 10, 30);
        return {
          s: "Toplam tutarı yazdır: adet ile fiyatın çarpımı.",
          k: `
          const adet = ${a};
          const fiyat = ${b};
          console.log(adet ___ fiyat);
          `,
          a: [["*"]],
          c: String(a * b),
          n: "Çarpma işareti yıldızdır.",
          i: "Çarpma için x harfi kullanılmaz.",
          t: [
            [0, ["x", "X"], "x bir harftir; çarpma işleci * işaretidir."],
            [
              0,
              ["+"],
              "Toplama iki sayıyı ekler; burada fiyat adet kadar tekrarlanmalı.",
            ],
          ],
        };
      },
      {
        s: "İkinci satırı yorum yap; program yalnız 'Hazır' yazsın.",
        k: `
        console.log('Hazır');
        ___ console.log('Deneme satırı');
        `,
        a: [["//"]],
        c: "Hazır",
        n: "// işaretinden satır sonuna kadar olan bölüm çalışmaz.",
        i: "Tek satırlık yorum iki eğik çizgiyle başlar.",
        t: [[0, ["#", "--"], "Bu işaret başka dillerin yorum işaretidir."]],
      },
      {
        s: "Metni doğru biçimde yazdır.",
        k: "console.log(___);",
        a: [["'Merhaba'"]],
        c: "Merhaba",
        n: "Metinler tırnak içinde yazılır.",
        i: "Merhaba sözcüğünü bir metin olarak yaz.",
        t: [
          [
            0,
            ["Merhaba"],
            "Tırnaksız sözcük değişken adı sayılır; böyle bir değişken yok.",
          ],
        ],
      },
    ],
    kaynaklar: [
      rehber("Grammar_and_types", "Grammar and types"),
      js("Lexical_grammar", "Lexical grammar"),
    ],
  }),

  ders("j00-konsol", {
    neden:
      "Program çalışırken içeride ne olduğunu göremezsin; konsol sana pencere açar. Değerleri doğru yazdırmayı bilmek hata aramanın yarısıdır.",
    nerede:
      "Tarayıcıda F12 ile açılan geliştirici araçlarında, Node.js'in komut penceresinde ve bu laboratuvarın Çıktı bölümünde aynı console nesnesi kullanılır.",
    hedefler: [
      "Birden çok değeri ve şablon metnini yazdırır.",
      "log, warn, error ve table arasındaki farkı bilir.",
    ],
    on: ["j00-ilk-program"],
    sure: 25,
    zorluk: 1,
    giris: [
      bolum(
        "Birden çok değer yazdırmak",
        "console.log virgülle ayrılan her değeri alır ve aralarına bir boşluk koyarak aynı satıra yazar. Boş çağrı yalnız boş bir satır bırakır.",
        `
        const ad = 'Ada';
        const puan = 85;
        console.log(ad, puan);
        console.log();
        console.log('Puan:', puan);
        `,
        "Ada 85\n\nPuan: 85",
      ),
      bolum(
        "Şablon metni",
        "Ters tırnakla yazılan metnin içine ${ } ile değer konur. Süslü ayraçların içindeki ifade önce hesaplanır, sonucu metne yerleşir. Uzun iletilerde + ile birleştirmekten daha okunaklıdır.",
        `
        const urun = 'defter';
        const fiyat = 45;
        console.log(\`3 \${urun}: \${3 * fiyat} lira\`);
        `,
        "3 defter: 135 lira",
      ),
      bolum(
        "Uyarı ve hata satırları",
        "console.warn ve console.error da değer yazar. Konsol onları renkle ayırır; programı durdurmazlar.",
        `
        console.log('Kayıt başladı');
        console.warn('Telefon boş bırakıldı');
        console.error('E-posta geçersiz');
        console.log('Kayıt bitti');
        `,
        `
        Kayıt başladı
        Telefon boş bırakıldı
        E-posta geçersiz
        Kayıt bitti
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Liste ve nesneleri yazdırmak",
        "Konsol dizileri köşeli, nesneleri süslü ayraçla gösterir. İçlerindeki metinleri tırnak içinde yazar; böylece '5' metni ile 5 sayısını ayırırsın.",
        `
        console.log(['5', 5]);
        console.log({ ad: 'Ada', puan: 85 });
        console.log('5', 5);
        `,
        `
        [ '5', 5 ]
        { ad: 'Ada', puan: 85 }
        5 5
        `,
      ),
      bolum(
        "Tablo olarak görmek",
        "Aynı özellikleri taşıyan nesnelerden oluşan bir listeyi console.table satır ve sütunlara böler.",
        `
        console.table([
          { ad: 'Ada', puan: 85 },
          { ad: 'Berk', puan: 42 },
        ]);
        `,
        `
        ┌─────────┬────────┬──────┐
        │ (index) │ ad     │ puan │
        ├─────────┼────────┼──────┤
        │ 0       │ 'Ada'  │ 85   │
        │ 1       │ 'Berk' │ 42   │
        └─────────┴────────┴──────┘
        `,
      ),
      bolum(
        "C++ ile farkı",
        "std::cout yeni satıra kendiliğinden geçmez; \\n yazman gerekir. console.log ise her çağrının sonunda yeni satıra geçer ve değerlerin arasına boşluk koyar.",
      ),
    ],
    terimler: [
      [
        "konsol",
        "console",
        "Programın iletilerini gösteren geliştirici penceresi.",
      ],
      [
        "şablon metni",
        "template literal",
        "Ters tırnakla yazılan, ${ } içine değer konabilen metin.",
      ],
      [
        "ifade",
        "expression",
        "Hesaplanınca bir değer veren kod parçası; örneğin 3 * fiyat.",
      ],
    ],
    hatalar: [
      [
        "Şablonu tek tırnakla yazmak: '${ad}'",
        "Değer yerleştirme yalnız ters tırnakta çalışır; tek tırnakta ${ad} olduğu gibi yazılır.",
        "Metni ters tırnakla başlatıp bitir.",
      ],
      [
        "console.error satırının programı durdurduğunu sanmak",
        "error yalnız kırmızı bir ileti yazar; sonraki satır yine çalışır.",
        "Programı durdurmak için throw kullanılır; hata yönetimi dersinde göreceksin.",
      ],
    ],
    gercek: [
      "Ödeme sayfasında toplam yanlış çıkınca geliştirici ara toplamı, indirimi ve kargoyu ayrı ayrı yazdırıp hangi adımda bozulduğunu bulur.",
      "Yayındaki siteler uyarıları console.warn ile yazar; böylece hata satırlarından ayrı süzülebilir.",
    ],
    kavram: [
      {
        s: "Hangisi “Ada 85” yazar? (ad = 'Ada', puan = 85)",
        d: "console.log(`${ad} ${puan}`);",
        y: {
          "console.log('${ad} ${puan}');":
            "Tek tırnakta değer yerleştirilmez; ${ad} olduğu gibi yazılır.",
          "console.log('ad puan');":
            "Bu, değişkenleri değil iki sözcüğü yazar.",
          "console.log(ad + puan);": "Arada boşluk olmaz: Ada85.",
        },
        n: "Ters tırnaklı metinde ${ } içindeki değişkenin değeri yerleşir.",
        i: "Kullanılan tırnağın türüne bak.",
      },
      {
        s: "console.error('Dikkat') satırından sonra program ne yapar?",
        d: "Sonraki satırdan devam eder",
        y: {
          Durur:
            "error yalnız ileti yazar; programı throw ya da gerçek bir hata durdurur.",
          "Baştan başlar": "Hiçbir konsol metodu programı yeniden başlatmaz.",
        },
        n: "console.error bir yazma işlemidir, programı durdurmaz.",
        i: "log ile aynı türden bir iş yapar.",
      },
      {
        s: "console.log([1, '1']) ne gösterir?",
        d: "[ 1, '1' ]",
        y: {
          "[ 1, 1 ]":
            "Dizi içindeki metin tırnakla gösterilir; tür farkı görünür.",
          "1 1": "Dizinin kendisi yazılır, öğeleri ayrı ayrı değil.",
        },
        n: "Konsol dizi içindeki metinleri tırnakla göstererek sayıdan ayırır.",
        i: "İki öğenin türü aynı mı?",
      },
    ],
    cikti: [
      (r) => {
        const a = int(r, 2, 6);
        const f = int(r, 2, 9) * 5;
        return {
          k: `
          const adet = ${a};
          const fiyat = ${f};
          console.log(\`\${adet} kalem\`);
          console.log(\`Toplam: \${adet * fiyat}\`);
          `,
          c: `
          ${a} kalem
          Toplam: ${a * f}
          `,
          n: "${ } içindeki ifade hesaplanır ve sonucu metne girer.",
          i: "İkinci satırda süslü ayraçların içinde bir çarpma var.",
          t: [
            [
              `${a} kalem\nToplam: ${a} * ${f}`,
              "${ } içindeki işlem hesaplanır; sonucu yazılır.",
            ],
          ],
        };
      },
      (r) => {
        const n = int(r, 1, 9);
        return {
          k: `
          const no = ${n};
          console.log('no: \${no}');
          console.log(\`no: \${no}\`);
          `,
          c: `
          no: \${no}
          no: ${n}
          `,
          n: "Tek tırnaklı metinde ${no} yalnız yazıdır. Ters tırnaklı metinde değeri yerleşir.",
          i: "İki satırın tırnakları farklı.",
          t: [
            [
              `no: ${n}\nno: ${n}`,
              "İlk satır tek tırnaklı; değer yerleştirilmez.",
            ],
          ],
        };
      },
      {
        k: `
        console.log('A', 'B');
        console.log('A' + 'B');
        `,
        c: `
        A B
        AB
        `,
        n: "Virgül, değerlerin arasına boşluk koydurur. + iki metni boşluksuz birleştirir.",
        i: "Virgül ile + aynı işi yapmaz.",
        t: [["A B\nA B", "+ metinleri doğrudan yapıştırır; boşluk eklemez."]],
      },
    ],
    bosluk: [
      (r) => {
        const y = int(r, 18, 40);
        return {
          s: `Çıktının “Yaş: ${y}” olması için boşluğu doldur.`,
          k: `
          const yas = ${y};
          console.log(\`Yaş: ___\`);
          `,
          a: [["${yas}"]],
          c: `Yaş: ${y}`,
          n: "Şablon metninde değer, dolar işareti ve süslü ayraçlarla yerleştirilir.",
          i: "Değişkenin adını ${ } içine yaz.",
          t: [
            [0, ["yas"], "Bu, değişkenin değerini değil yas sözcüğünü yazar."],
            [0, ["{yas}"], "Başına $ işareti gerekir."],
          ],
        };
      },
      {
        s: "İletiyi uyarı olarak yaz.",
        k: "console.___('Pil azaldı');",
        a: [["warn"]],
        c: "Pil azaldı",
        n: "console.warn iletiyi uyarı olarak işaretler.",
        i: "“Uyarmak” anlamına gelen İngilizce fiil.",
        t: [[0, ["warning"], "Metodun adı kısadır: warn."]],
      },
      {
        s: "İki değeri tek satırda, aralarında boşlukla yazdır.",
        k: `
        const ad = 'Ada';
        const no = 7;
        console.log(ad___ no);
        `,
        a: [[","]],
        c: "Ada 7",
        n: "Virgülle ayrılan değerler aynı satıra aralarında boşlukla yazılır.",
        i: "log birden çok değer alabilir; onları ne ayırır?",
        t: [[0, ["+"], "+ metinle sayıyı boşluksuz birleştirir: Ada7."]],
      },
    ],
    kaynaklar: [
      mdn("Web/API/console/log_static", "console.log"),
      js("Template_literals", "Template literals"),
    ],
  }),
);
