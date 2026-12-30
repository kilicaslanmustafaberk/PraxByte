/** J08 Tarayıcı: DOM, olaylar, form, localStorage. */
import { EK } from "./j08-ek.ts";
import { api, bolum, ders, dersler, int, mdn, pick, rehber } from "./ortak.ts";

export const LESSONS = dersler(
  ders("j08-dom", {
    neden:
      "Tarayıcı HTML'yi okuyunca sayfayı nesnelerden oluşan bir ağaca çevirir. JavaScript bu ağacı değiştirince ekrandaki sayfa da değişir.",
    nerede:
      "Sepet simgesindeki sayı, yeni gelen mesaj, açılıp kapanan bölüm: sayfada değişen her şey.",
    hedefler: [
      "Öğe seçer, metnini ve sınıfını değiştirir.",
      "Yeni öğe oluşturup sayfaya ekler.",
    ],
    on: ["j06-nesneler", "j07-metin-islemleri"],
    sure: 40,
    zorluk: 3,
    giris: [
      bolum(
        "Öğe seçmek",
        "querySelector, CSS seçicisine uyan ilk öğeyi verir: '#kimlik', '.sinif', 'li'. querySelectorAll hepsini verir. Bulunamazsa querySelector null döndürür.",
        `
        const baslik = document.querySelector('#baslik');
        const ogeler = document.querySelectorAll('li');
        console.log(baslik.textContent);
        console.log(ogeler.length, ogeler[1].textContent);
        console.log(document.querySelector('.yok'));
        `,
        `
        Alışveriş
        2 Süt
        null
        `,
        {
          html: '<h1 id="baslik">Alışveriş</h1>\n<ul>\n  <li>Ekmek</li>\n  <li>Süt</li>\n</ul>',
        },
      ),
      bolum(
        "Değiştirmek",
        "textContent öğenin metnini, classList sınıflarını, style satır içi görünümünü değiştirir. Görünüm için çoğu zaman sınıf eklemek style yazmaktan düzenlidir.",
        `
        const kutu = document.querySelector('#durum');
        kutu.textContent = 'Kaydedildi';
        kutu.classList.add('basari');
        kutu.style.fontWeight = 'bold';
        console.log(kutu.className);
        `,
        "kart basari",
        { html: '<p id="durum" class="kart">Bekliyor</p>' },
      ),
      bolum(
        "Yeni öğe eklemek",
        "createElement öğeyi oluşturur ama sayfaya koymaz. append ile bir kapsayıcının sonuna eklenince görünür.",
        `
        const liste = document.querySelector('ul');
        for (const ad of ['Ekmek', 'Süt', 'Peynir']) {
          const li = document.createElement('li');
          li.textContent = ad;
          liste.append(li);
        }
        console.log(liste.children.length);
        `,
        "3",
        { html: "<ul></ul>" },
      ),
    ],
    ayrinti: [
      bolum(
        "textContent mi, innerHTML mi?",
        "innerHTML verilen metni HTML olarak yorumlar. Kullanıcının yazdığı metni innerHTML ile koyarsan, içindeki etiketler sayfanın parçası olur; onerror gibi bir niteliğe yazılmış zararlı kod çalışabilir. Kullanıcı metni için her zaman textContent kullan.",
        `
        const yorum = '<b>Merhaba</b>';
        document.querySelector('#a').textContent = yorum;
        document.querySelector('#b').innerHTML = yorum;
        console.log(document.querySelector('#a').children.length);
        console.log(document.querySelector('#b').children.length);
        `,
        `
        0
        1
        `,
        { html: '<p id="a"></p>\n<p id="b"></p>' },
      ),
      bolum(
        "Ağaçta gezmek ve silmek",
        "parentElement bir üstteki, children alttaki öğeleri verir. closest yukarı doğru seçiciye uyan ilk öğeyi arar. remove öğeyi sayfadan kaldırır.",
        `
        const sil = document.querySelector('button');
        const satir = sil.closest('li');
        console.log(satir.parentElement.tagName);
        satir.remove();
        console.log(document.querySelectorAll('li').length);
        `,
        `
        UL
        1
        `,
        {
          html: "<ul>\n  <li>Ekmek <button>Sil</button></li>\n  <li>Süt</li>\n</ul>",
        },
      ),
      bolum(
        "Kendi verini öğede saklamak",
        "data- ile başlayan nitelikler dataset üzerinden okunur. Değer her zaman metindir.",
        `
        const d = document.querySelector('button');
        console.log(d.dataset.urunNo, typeof d.dataset.urunNo);
        `,
        "7 string",
        { html: '<button data-urun-no="7">Sepete ekle</button>' },
      ),
      bolum(
        "Bu laboratuvarın sayfası",
        "Buradaki sayfa gerçek tarayıcının küçük bir modelidir: öğe seçme, oluşturma, olaylar ve form çalışır. CSS dosyası, resim, canvas ve sayfa ölçüleri yoktur. Aynı kod gerçek tarayıcıda da çalışır.",
      ),
    ],
    terimler: [
      ["DOM", "Document Object Model", "Sayfanın nesnelerden oluşan ağacı."],
      ["öğe", "element", "HTML etiketinin nesne karşılığı."],
      ["seçici", "selector", "Öğeyi tarif eden CSS yazımı."],
    ],
    hatalar: [
      [
        "querySelector('baslik') yazmak",
        "Bu, <baslik> adlı etiketi arar ve null verir; sonraki satır hata verir.",
        "Kimlik için '#baslik', sınıf için '.baslik' yaz.",
      ],
      [
        "Oluşturulan öğeyi eklemeyi unutmak",
        "createElement öğeyi yalnız bellekte kurar.",
        "kapsayici.append(oge) yaz.",
      ],
      [
        "Kullanıcı metnini innerHTML ile koymak",
        "Metindeki etiketler çalışır; güvenlik açığı oluşur.",
        "textContent kullan.",
      ],
    ],
    gercek: [
      "Mesajlaşma sayfası yeni mesajı createElement ile üretip listenin sonuna ekler.",
      "Karanlık görünüm düğmesi yalnız gövdeye bir sınıf ekler; renkleri CSS değiştirir.",
    ],
    kavram: [
      {
        s: "id değeri toplam olan öğeyi seçen hangisi?",
        d: "document.querySelector('#toplam')",
        y: {
          "document.querySelector('toplam')": "<toplam> etiketini arar.",
          "document.querySelector('.toplam')": "Nokta sınıf arar.",
        },
        n: "# kimlik seçicisidir.",
        i: "CSS'de kimlik nasıl yazılır?",
      },
      {
        s: "Kullanıcının yorumunu sayfaya koyarken hangisi güvenlidir?",
        d: "p.textContent = yorum",
        y: {
          "p.innerHTML = yorum": "Yorumdaki etiketler çalıştırılır.",
          "document.write(yorum)": "Bu da metni HTML olarak yorumlar.",
        },
        n: "textContent metni olduğu gibi gösterir.",
        i: "Hangisi etiketleri yorumlamaz?",
      },
      {
        s: "createElement('li') sonrasında öğe neden görünmez?",
        d: "Henüz sayfaya eklenmedi",
        y: {
          "Metni boş olduğu için": "Metni olsa da eklenmeden görünmez.",
          "Sayfayı yenilemek gerektiği için": "append yeterlidir.",
        },
        n: "Öğe append ile ağaca bağlanınca görünür.",
        i: "Oluşturmak ile eklemek aynı şey mi?",
      },
    ],
    cikti: [
      (r) => {
        const n = int(r, 2, 5);
        return {
          k: `
          const ul = document.createElement('ul');
          for (let i = 1; i <= ${n}; i++) {
            const li = document.createElement('li');
            li.textContent = 'Madde ' + i;
            ul.append(li);
          }
          console.log(ul.children.length, ul.children[1].textContent);
          `,
          c: `${n} Madde 2`,
          n: "children 0'dan numaralanır; 1 numara ikinci maddedir.",
          i: "Kaç li ekleniyor?",
          t: [[`${n} Madde 1`, "children[1] ikinci öğedir."]],
        };
      },
      (r) => {
        const s = pick(r, ["secili", "kart", "hata"]);
        return {
          k: `
          const p = document.createElement('p');
          p.classList.add('${s}');
          console.log(p.classList.contains('${s}'));
          p.classList.toggle('${s}');
          console.log(p.className === '');
          `,
          c: `
          true
          true
          `,
          n: "toggle, sınıf varsa çıkarır; className boş kalır.",
          i: "toggle “varsa çıkar, yoksa ekle” demektir.",
        };
      },
      {
        k: `
        const p = document.createElement('p');
        p.textContent = '<i>x</i>';
        console.log(p.children.length, p.textContent);
        `,
        c: "0 <i>x</i>",
        n: "textContent metni etiket olarak yorumlamaz.",
        i: "Metin mi, HTML mi konuyor?",
        t: [["1 x", "Bu sonuç innerHTML ile olurdu."]],
      },
    ],
    bosluk: [
      {
        s: "Öğeyi listeye ekle.",
        k: `
        const ul = document.createElement('ul');
        const li = document.createElement('li');
        ul.___(li);
        console.log(ul.children.length);
        `,
        a: [["append", "appendChild", "prepend"]],
        c: "1",
        n: "append öğeyi kapsayıcının sonuna koyar.",
        i: "“Sonuna ekle”.",
        t: [[0, ["push"], "push dizilerin metodudur."]],
      },
      {
        s: "Paragrafın metnini değiştir.",
        k: `
        const p = document.createElement('p');
        p.___ = 'Hazır';
        console.log(p.textContent);
        `,
        a: [["textContent", "innerText", "innerHTML"]],
        c: "Hazır",
        n: "textContent öğenin metnidir.",
        i: "“Metin içeriği”.",
        t: [[0, ["value"], "value form alanlarının değeridir."]],
      },
      {
        s: "Sınıf ekle.",
        k: `
        const d = document.createElement('div');
        d.classList.___('secili');
        console.log(d.className);
        `,
        a: [["add", "toggle"]],
        c: "secili",
        n: "classList.add sınıfı ekler.",
        i: "“Ekle”.",
        t: [
          [
            0,
            ["push", "append"],
            "classList dizi değildir; sınıf add ile eklenir.",
          ],
        ],
      },
    ],
    kaynaklar: [
      api("Document_Object_Model/Introduction", "Introduction to the DOM"),
      api("Document/querySelector", "querySelector"),
      api("Node/textContent", "textContent"),
    ],
  }),

  ders("j08-olaylar", {
    neden:
      "Sayfa kullanıcının ne zaman tıklayacağını bilemez. Olay dinleyicisi, “bu olunca şunu yap” demenin yoludur.",
    nerede: "Düğmeler, klavye kısayolları, sürükleme, form gönderme.",
    hedefler: [
      "addEventListener ile tıklama ve tuş dinler.",
      "event.target ile olay yayılmasını kullanır.",
    ],
    on: ["j08-dom", "j04-callback"],
    sure: 35,
    zorluk: 3,
    giris: [
      bolum(
        "Tıklamayı dinlemek",
        "addEventListener olayın adını ve çalışacak fonksiyonu alır. Fonksiyon her tıklamada yeniden çağrılır. Çalıştırdıktan sonra sayfadaki düğmeye bas.",
        `
        let sayi = 0;
        const dugme = document.querySelector('#artir');
        const yazi = document.querySelector('#sayi');
        dugme.addEventListener('click', () => {
          sayi++;
          yazi.textContent = sayi;
          console.log('tıklandı', sayi);
        });
        `,
        `
        tıklandı 1
        tıklandı 2
        `,
        {
          html: '<p id="sayi">0</p>\n<button id="artir">Artır</button>',
          olaylar: ["tikla #artir", "tikla #artir"],
          not: "Örnek çıktı, düğmeye iki kez basıldıktan sonrasını gösterir.",
        },
      ),
      bolum(
        "Olay nesnesi",
        "Dinleyiciye olayla ilgili bilgi taşıyan bir nesne verilir. target olayın gerçekleştiği öğedir. Klavye olaylarında key basılan tuşun adıdır.",
        `
        const alan = document.querySelector('input');
        alan.addEventListener('keydown', (olay) => {
          console.log(olay.key);
          if (olay.key === 'Enter') console.log('Aranan:', olay.target.value);
        });
        `,
        `
        Enter
        Aranan: kalem
        `,
        {
          html: '<input value="kalem" aria-label="Ara">',
          olaylar: ["tus input=Enter"],
          not: "Örnek çıktı, alanda Enter'a basıldıktan sonrasını gösterir.",
        },
      ),
    ],
    ayrinti: [
      bolum(
        "Olaylar yukarı yayılır",
        "Bir öğedeki tıklama sırayla üstündeki öğelere de ulaşır. Bu sayede her satıra ayrı dinleyici koymak yerine listeye tek dinleyici koyarsın; sonradan eklenen satırlar da çalışır.",
        `
        document.querySelector('ul').addEventListener('click', (olay) => {
          const li = olay.target.closest('li');
          if (!li) return;
          li.classList.toggle('yapildi');
          console.log(li.textContent, li.className);
        });
        `,
        `
        Oku yapildi
        Yaz yapildi
        Oku
        `,
        {
          html: "<ul>\n  <li>Oku</li>\n  <li>Yaz</li>\n</ul>",
          olaylar: ["tikla li:1", "tikla li:2", "tikla li:1"],
          not: "Örnek çıktı: Oku, Yaz ve yeniden Oku satırlarına basıldı.",
        },
      ),
      bolum(
        "Yayılmayı ve olağan davranışı durdurmak",
        "stopPropagation olayın yukarı gitmesini, preventDefault tarayıcının kendi davranışını (formu gönderme, bağlantıya gitme) engeller. İkisi ayrı şeylerdir.",
        `
        document.querySelector('.kart').addEventListener('click', () => console.log('kart'));
        document.querySelector('#sil').addEventListener('click', (olay) => {
          olay.stopPropagation();
          console.log('yalnız sil');
        });
        `,
        "yalnız sil",
        {
          html: '<div class="kart">Not <button id="sil">Sil</button></div>',
          olaylar: ["tikla #sil"],
          not: "Örnek çıktı, Sil düğmesine basıldıktan sonrasını gösterir.",
        },
      ),
      bolum(
        "Dinleyiciyi kaldırmak",
        "removeEventListener aynı fonksiyonu ister; bu yüzden fonksiyona ad ver. Yalnız bir kez çalışacaksa { once: true } yeterlidir.",
        `
        const d = document.querySelector('button');
        d.addEventListener('click', () => console.log('hoş geldin'), { once: true });
        `,
        "hoş geldin",
        {
          html: "<button>Başla</button>",
          olaylar: ["tikla button", "tikla button"],
          not: "Düğmeye iki kez basılsa da ileti bir kez yazılır.",
        },
      ),
    ],
    terimler: [
      [
        "olay",
        "event",
        "Tıklama, tuş ya da sayfa yüklenmesi gibi bir gelişme.",
      ],
      ["olay dinleyicisi", "event listener", "Olay olunca çağrılan fonksiyon."],
      [
        "yayılma",
        "event bubbling",
        "Olayın içteki öğeden dıştakilere ulaşması.",
      ],
      [
        "olay devri",
        "event delegation",
        "Çok sayıda öğe için kapsayıcıya tek dinleyici koymak.",
      ],
    ],
    hatalar: [
      [
        "addEventListener('click', kaydet()) yazmak",
        "kaydet hemen çalışır; tıklamada hiçbir şey olmaz.",
        "Parantezsiz ver: kaydet",
      ],
      [
        "Dinleyiciyi başka bir dinleyicinin içinde eklemek",
        "Her tıklamada bir dinleyici daha eklenir; iş katlanarak tekrarlanır.",
        "Dinleyiciyi bir kez, dışarıda ekle.",
      ],
      [
        "'onclick' adını kullanmak",
        "addEventListener'da olayın adı 'click'tir.",
        "on önekini yazma.",
      ],
    ],
    gercek: [
      "Yapılacaklar listesinde yüzlerce satır için tek dinleyici yeterlidir.",
      "Ctrl+S kısayolu: keydown dinlenir, preventDefault ile tarayıcının kaydetme penceresi engellenir.",
    ],
    kavram: [
      {
        s: "Listeye sonradan eklenen satırlar da tıklamaya yanıt versin. En uygun yol?",
        d: "Dinleyiciyi ul öğesine koyup olay.target'a bakmak",
        y: {
          "Baştaki her li'ye dinleyici koymak":
            "Sonradan eklenenlerde dinleyici olmaz.",
          "Sayfayı her eklemede yenilemek":
            "Program baştan başlar ve veri kaybolur.",
        },
        n: "Olay yukarı yayıldığı için kapsayıcı bütün satırları duyar.",
        i: "Olaylar hangi yöne yayılır?",
      },
      {
        s: "preventDefault ne yapar?",
        d: "Tarayıcının o olaydaki kendi davranışını engeller",
        y: {
          "Olayın yukarı yayılmasını durdurur": "Bu stopPropagation'ın işidir.",
          "Dinleyiciyi kaldırır": "Bu removeEventListener'ın işidir.",
        },
        n: "Örneğin formun gönderilip sayfanın yenilenmesini önler.",
        i: "“Varsayılanı önle”.",
      },
      {
        s: "olay.target nedir?",
        d: "Olayın gerçekleştiği en içteki öğe",
        y: {
          "Dinleyicinin eklendiği öğe": "O, olay.currentTarget'tır.",
          "Farenin konumu": "Konum clientX ve clientY'dedir.",
        },
        n: "Düğmenin içindeki simgeye basılırsa target simge olur; closest bu yüzden kullanılır.",
        i: "Tam olarak nereye basıldı?",
      },
    ],
    cikti: [
      (r) => {
        const n = int(r, 2, 4);
        return {
          k: `
          const d = document.createElement('button');
          let n = 0;
          d.addEventListener('click', () => {
            n += 2;
          });
          console.log(n);
          ${Array.from({ length: n }, () => "d.click();").join("\n          ")}
          console.log(n);
          `,
          c: `
          0
          ${2 * n}
          `,
          n: "Dinleyici eklenince çalışmaz; her click() çağrısında çalışır.",
          i: "Dinleyici kaç kez çağrılıyor?",
          t: [
            [
              `2\n${2 * n + 2}`,
              "addEventListener fonksiyonu hemen çalıştırmaz.",
            ],
          ],
        };
      },
      {
        k: `
        const dis = document.createElement('div');
        const ic = document.createElement('button');
        dis.append(ic);
        dis.addEventListener('click', () => console.log('dış'));
        ic.addEventListener('click', () => console.log('iç'));
        ic.click();
        `,
        c: `
        iç
        dış
        `,
        n: "Olay önce basılan öğede, sonra üstündekilerde çalışır.",
        i: "Olay içten dışa yayılır.",
        t: [
          ["dış\niç", "Yayılma içten dışa doğrudur."],
          ["iç", "Olay üstteki öğeye de ulaşır."],
        ],
      },
      {
        k: `
        const d = document.createElement('button');
        const f = () => console.log('bas');
        d.addEventListener('click', f);
        d.click();
        d.removeEventListener('click', f);
        d.click();
        console.log('son');
        `,
        c: `
        bas
        son
        `,
        n: "Dinleyici kaldırıldıktan sonraki tıklama etkisizdir.",
        i: "İkinci tıklamada dinleyici var mı?",
      },
    ],
    bosluk: [
      {
        s: "Tıklamayı dinle.",
        k: `
        const d = document.createElement('button');
        d.addEventListener(___, () => console.log('tamam'));
        d.click();
        `,
        a: [["'click'"]],
        c: "tamam",
        n: "Olayın adı 'click'tir.",
        i: "Tırnak içinde, on öneki olmadan.",
        t: [[0, ["'onclick'"], "addEventListener'da on öneki yazılmaz."]],
      },
      {
        s: "Olayın yukarı yayılmasını durdur.",
        k: `
        const kart = document.createElement('div');
        const sil = document.createElement('button');
        kart.append(sil);
        kart.addEventListener('click', () => console.log('kart'));
        sil.addEventListener('click', (e) => {
          e.___();
          console.log('sil');
        });
        sil.click();
        `,
        a: [["stopPropagation", "stopImmediatePropagation"]],
        c: "sil",
        n: "stopPropagation olayı bu öğede bırakır.",
        i: "“Yayılmayı durdur”.",
        t: [
          [
            0,
            ["preventDefault"],
            "Bu, tarayıcının kendi davranışını engeller; yayılmayı durdurmaz.",
          ],
        ],
      },
      {
        s: "Olayın gerçekleştiği öğenin metnini yaz.",
        k: `
        const d = document.createElement('button');
        d.textContent = 'Kaydet';
        d.addEventListener('click', (e) => console.log(e.___.textContent));
        d.click();
        `,
        a: [["target", "currentTarget"]],
        c: "Kaydet",
        n: "target olayın gerçekleştiği öğedir.",
        i: "“Hedef”.",
      },
    ],
    kaynaklar: [
      api("EventTarget/addEventListener", "addEventListener"),
      mdn(
        "Learn_web_development/Core/Scripting/Event_bubbling",
        "Event bubbling",
      ),
    ],
  }),

  ders("j08-formlar", {
    neden:
      "Kullanıcının yazdığını almak, denetlemek ve yanlışını anlaşılır biçimde söylemek neredeyse her sayfanın işidir.",
    nerede: "Kayıt, giriş, arama, sipariş ve yorum formları.",
    hedefler: [
      "submit olayını yakalar ve alan değerlerini okur.",
      "Girdiyi denetleyip anlaşılır hata iletisi gösterir.",
    ],
    on: ["j08-olaylar", "j01-tur-donusumleri"],
    sure: 35,
    zorluk: 3,
    giris: [
      bolum(
        "Formu yakalamak",
        "submit olayı hem düğmeyle hem Enter tuşuyla tetiklenir. Tarayıcı form gönderilince sayfayı yeniler; preventDefault bunu durdurur. Alanın içeriği value özelliğindedir ve her zaman metindir.",
        `
        const form = document.querySelector('form');
        form.addEventListener('submit', (olay) => {
          olay.preventDefault();
          const ad = document.querySelector('#ad').value.trim();
          console.log('Merhaba ' + ad);
        });
        `,
        "Merhaba Ada",
        {
          html: '<form>\n  <label for="ad">Adın</label>\n  <input id="ad">\n  <button>Gönder</button>\n</form>',
          olaylar: ["yaz #ad= Ada ", "tikla button"],
          not: "Örnek çıktı, alana Ada yazılıp Gönder'e basıldıktan sonrasını gösterir.",
        },
      ),
      bolum(
        "Denetlemek ve geri bildirim vermek",
        "Hata iletisi neyin yanlış olduğunu ve nasıl düzeltileceğini söylemeli, ilgili alanın yanında durmalıdır. Kullanıcının yazdığı silinmez.",
        `
        const form = document.querySelector('form');
        const uyari = document.querySelector('#uyari');
        form.addEventListener('submit', (olay) => {
          olay.preventDefault();
          const adet = Number(document.querySelector('#adet').value);
          if (!Number.isInteger(adet) || adet < 1) {
            uyari.textContent = 'Adet 1 ya da daha büyük bir tam sayı olmalı.';
          } else {
            uyari.textContent = '';
            console.log('Sepete eklendi:', adet);
          }
          console.log('uyarı:', uyari.textContent);
        });
        `,
        `
        uyarı: Adet 1 ya da daha büyük bir tam sayı olmalı.
        Sepete eklendi: 3
        uyarı:
        `,
        {
          html: '<form>\n  <label for="adet">Adet</label>\n  <input id="adet" value="0">\n  <p id="uyari" class="hata" role="alert"></p>\n  <button>Ekle</button>\n</form>',
          olaylar: ["tikla button", "yaz #adet=3", "tikla button"],
          not: "Örnek çıktı: önce 0 ile, sonra 3 yazılarak Ekle'ye basıldı.",
        },
      ),
    ],
    ayrinti: [
      bolum(
        "Bütün alanları birden okumak",
        "FormData, name niteliği olan alanları toplar. Object.fromEntries ile nesneye çevrilir. name yazılmayan alan gelmez.",
        `
        document.querySelector('form').addEventListener('submit', (olay) => {
          olay.preventDefault();
          const veri = Object.fromEntries(new FormData(olay.target));
          console.log(veri);
        });
        `,
        "{ ad: 'Ece', sinif: 'B' }",
        {
          html: '<form>\n  <input name="ad" value="Ece" aria-label="Ad">\n  <select name="sinif" aria-label="Sınıf"><option>A</option><option selected>B</option></select>\n  <button>Kaydet</button>\n</form>',
          olaylar: ["tikla button"],
          not: "Örnek çıktı, Kaydet'e basıldıktan sonrasını gösterir.",
        },
      ),
      bolum(
        "Yazarken tepki vermek",
        "input olayı her değişiklikte, change ise alan bırakıldığında ya da seçim değişince çalışır. Canlı arama için input kullanılır. Onay kutusunun durumu checked özelliğindedir.",
        `
        const alan = document.querySelector('#ara');
        const urunler = ['defter', 'kalem', 'dergi'];
        alan.addEventListener('input', () => {
          console.log(urunler.filter((u) => u.startsWith(alan.value)));
        });
        `,
        `
        [ 'defter', 'dergi' ]
        [ 'defter' ]
        `,
        {
          html: '<label for="ara">Ürün ara</label>\n<input id="ara">',
          olaylar: ["yaz #ara=de", "yaz #ara=def"],
          not: "Örnek çıktı, alana önce de, sonra def yazıldığında oluşur.",
        },
      ),
      bolum(
        "Tarayıcı denetimi yetmez",
        "Sayfadaki denetim kullanıcıya hızlı yanıt vermek içindir. İsteyen kişi onu atlayıp sunucuya doğrudan istek gönderebilir; bu yüzden aynı kurallar sunucuda da denetlenmelidir.",
      ),
    ],
    terimler: [
      ["form gönderme", "submit", "Formun düğme ya da Enter ile tamamlanması."],
      [
        "doğrulama",
        "validation",
        "Girdinin kurallara uyup uymadığını denetlemek.",
      ],
    ],
    hatalar: [
      [
        "Düğmenin click olayını dinlemek",
        "Formda gönder düğmesi yoksa Enter ile gönderme yakalanmaz ve sayfa yenilenir. Ayrıca click, alanlar geçersizken de çalışır.",
        "Formun submit olayını dinle.",
      ],
      [
        "preventDefault yazmamak",
        "Sayfa yenilenir; konsoldaki iletiler ve veriler kaybolur.",
        "İlk satıra olay.preventDefault() koy.",
      ],
      [
        "alan.value yerine alan'ı kullanmak",
        "Öğe nesnesi metin değildir.",
        "alan.value kullan.",
      ],
    ],
    gercek: [
      "Üyelik formu parolayı yazarken kuralları gösterir, gönderince yalnız eksik alanı işaretler.",
      "Arama kutusu her tuşta listeyi daraltır.",
    ],
    kavram: [
      {
        s: "Form Enter ile de gönderilsin. Hangi olay dinlenmeli?",
        d: "Formun submit olayı",
        y: {
          "Düğmenin click olayı":
            "click alanlar geçersizken de çalışır ve düğmesiz göndermeyi kaçırır; submit yalnız form gerçekten gönderilirken çalışır.",
          "Alanın input olayı": "Her tuşta çalışır.",
        },
        n: "submit düğmeyi de Enter'ı da kapsar.",
        i: "“Gönder” anlamına gelen olay.",
      },
      {
        s: 'type="number" alanının value değeri hangi türdedir?',
        d: "string",
        y: {
          number: "Alan türü ne olursa olsun value metindir.",
          undefined: "Boşsa bile '' gelir.",
        },
        n: "Hesaptan önce Number ile çevrilir.",
        i: "Formdan gelen her şey …",
      },
      {
        s: "Hangi hata iletisi daha yararlı?",
        d: "Telefon 10 haneli olmalı. Örnek: 5321234567",
        y: {
          "Geçersiz giriş": "Neyin yanlış olduğunu söylemiyor.",
          "Hata: 422": "Kod kullanıcıya bir şey anlatmaz.",
        },
        n: "İyi ileti sorunu ve çözümü birlikte söyler.",
        i: "Kullanıcı okuyunca ne yapacağını bilmeli.",
      },
    ],
    cikti: [
      (r) => {
        const n = int(r, 2, 9);
        return {
          k: `
          const alan = document.createElement('input');
          alan.value = '${n}';
          console.log(alan.value + 1);
          console.log(Number(alan.value) + 1);
          `,
          c: `
          ${n}1
          ${n + 1}
          `,
          n: "value metindir; + birleştirir.",
          i: "value'nun türü nedir?",
          t: [[`${n + 1}\n${n + 1}`, "value sayı değil metindir."]],
        };
      },
      {
        k: `
        const onay = document.createElement('input');
        onay.type = 'checkbox';
        onay.addEventListener('change', () => console.log(onay.checked));
        onay.click();
        onay.click();
        `,
        c: `
        true
        false
        `,
        n: "Her tıklama durumu tersine çevirir ve change oluşturur.",
        i: "Kutu başta işaretsiz.",
      },
      (r) => {
        const p = pick(r, ["kedi", "karabiber", "gunes2026"]);
        return {
          k: `
          const denetle = (p) => {
            if (p.length < 8) return 'En az 8 karakter';
            if (!/\\d/.test(p)) return 'En az bir rakam';
            return 'Uygun';
          };
          console.log(denetle('${p}'));
          `,
          c:
            p.length < 8
              ? "En az 8 karakter"
              : /\d/.test(p)
                ? "Uygun"
                : "En az bir rakam",
          n: "Kurallar sırayla denenir; ilk uymayan kuralın iletisi döner.",
          i: "Uzunluğu say, sonra rakam ara.",
        };
      },
    ],
    bosluk: [
      {
        s: "Formun sayfayı yenilemesini engelle.",
        k: `
        const form = document.createElement('form');
        const d = document.createElement('button');
        form.append(d);
        document.body.append(form);
        form.addEventListener('submit', (e) => {
          e.___();
          console.log('gönderilmedi:', e.defaultPrevented);
        });
        d.click();
        `,
        a: [["preventDefault"]],
        c: "gönderilmedi: true",
        n: "preventDefault tarayıcının gönderme davranışını durdurur.",
        i: "“Varsayılanı önle”.",
        t: [
          [0, ["stopPropagation"], "Yayılmayı durdurur; sayfa yine yenilenir."],
        ],
      },
      {
        s: "Alanın içeriğini boşluksuz al.",
        k: `
        const a = document.createElement('input');
        a.value = '  Ada ';
        console.log(a.___.trim());
        `,
        a: [["value"]],
        c: "Ada",
        n: "Form alanının içeriği value özelliğindedir.",
        i: "“Değer”.",
        t: [
          [
            0,
            ["textContent", "innerHTML"],
            "input öğesinin metni yoktur; içeriği value'dadır.",
          ],
        ],
      },
      {
        s: "Her değişiklikte çalışan olayı yaz.",
        k: `
        const a = document.createElement('input');
        a.addEventListener(___, () => console.log(a.value.length));
        a.value = 'abc';
        a.dispatchEvent(new Event('input'));
        `,
        a: [["'input'"]],
        c: "3",
        n: "input olayı her değişiklikte oluşur.",
        i: "Son satırda gönderilen olayın adına bak.",
        t: [[0, ["'change'"], "change alan bırakılınca oluşur."]],
      },
    ],
    kaynaklar: [
      mdn(
        "Learn_web_development/Extensions/Forms/Form_validation",
        "Client-side form validation",
      ),
      api("FormData", "FormData"),
      rehber("Regular_expressions", "Regular expressions"),
    ],
  }),

  ders("j08-yerel-kayit", {
    neden:
      "Sayfa yenilenince değişkenler silinir. localStorage küçük verileri aynı tarayıcıda saklar; liste ya da ayar yeniden açılınca yerinde durur.",
    nerede:
      "Tema seçimi, taslak metin, son aramalar, çevrimdışı yapılacaklar listesi.",
    hedefler: [
      "Veriyi JSON ile saklar ve geri okur.",
      "localStorage'ın sınırlarını ve neyin saklanmaması gerektiğini bilir.",
    ],
    on: ["j07-json", "j08-dom"],
    sure: 30,
    zorluk: 2,
    giris: [
      bolum(
        "Saklamak ve okumak",
        "setItem anahtar ve değer yazar, getItem okur. Değer yoksa null gelir. Bu laboratuvarda kayıt dosyana bağlıdır; ders içindeki örnek her çalıştırmada boş başlar.",
        `
        console.log(localStorage.getItem('tema'));
        localStorage.setItem('tema', 'koyu');
        console.log(localStorage.getItem('tema'));
        `,
        `
        null
        koyu
        `,
      ),
      bolum(
        "Yalnız metin saklanır",
        "Nesne ya da dizi verirsen metne çevrilir ve bozulur. Yazarken JSON.stringify, okurken JSON.parse kullan.",
        `
        const gorevler = ['Oku', 'Yaz'];
        localStorage.setItem('yanlis', { a: 1 });
        localStorage.setItem('gorevler', JSON.stringify(gorevler));
        console.log(localStorage.getItem('yanlis'));
        console.log(JSON.parse(localStorage.getItem('gorevler')).length);
        `,
        `
        [object Object]
        2
        `,
      ),
      bolum(
        "Güvenli okuma",
        "Kayıt hiç olmayabilir ya da bozulmuş olabilir. Okuma işini varsayılan değer veren bir fonksiyona koy.",
        `
        function oku(anahtar, yedek) {
          try {
            return JSON.parse(localStorage.getItem(anahtar)) ?? yedek;
          } catch {
            return yedek;
          }
        }
        localStorage.setItem('bozuk', '{eksik');
        console.log(oku('bozuk', []));
        console.log(oku('hicYok', { dil: 'tr' }));
        `,
        `
        []
        { dil: 'tr' }
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Silmek",
        "removeItem tek anahtarı, clear o siteye ait bütün kaydı siler.",
        `
        localStorage.setItem('a', '1');
        localStorage.setItem('b', '2');
        localStorage.removeItem('a');
        console.log(localStorage.length, localStorage.getItem('a'));
        localStorage.clear();
        console.log(localStorage.length);
        `,
        `
        1 null
        0
        `,
      ),
      bolum(
        "Sınırlar",
        "Kayıt siteye özeldir ve yaklaşık 5 MB ile sınırlıdır. Kullanıcı tarayıcı verilerini silerse kaybolur; önemli veriyi yalnız burada tutma.",
      ),
      bolum(
        "Ne saklanmaz?",
        "Sayfada çalışan her kod localStorage'ı okuyabilir. Parola, kart numarası ve oturum anahtarı gibi gizli bilgileri burada tutma.",
      ),
      bolum(
        "C++ ile farkı",
        "C++ programı veriyi dosyaya kendisi yazar. Tarayıcıdaki kod güvenlik nedeniyle bilgisayarın dosyalarına serbestçe ulaşamaz; localStorage tarayıcının verdiği sınırlı bir alandır.",
      ),
    ],
    terimler: [
      [
        "yerel kayıt",
        "local storage",
        "Tarayıcının siteye ayırdığı kalıcı anahtar-değer alanı.",
      ],
      ["anahtar", "key", "Kaydı bulmak için kullanılan ad."],
    ],
    hatalar: [
      [
        "Diziyi stringify etmeden saklamak",
        "'Oku,Yaz' gibi tek metin olur; geri okununca dizi değildir.",
        "JSON.stringify kullan.",
      ],
      [
        "getItem sonucunu denetlemeden kullanmak",
        "İlk açılışta null gelir ve program hata verir.",
        "?? ile varsayılan ver.",
      ],
    ],
    gercek: [
      "Yarım kalan yorumun, sayfa yanlışlıkla kapansa da geri gelmesi yerel kayıtla sağlanabilir.",
      "Oyunun en yüksek puanı aynı bilgisayarda saklanır.",
    ],
    kavram: [
      {
        s: "localStorage.setItem('n', 5) sonrası getItem('n') ne verir?",
        d: "'5' metni",
        y: { "5 sayısı": "Her değer metne çevrilir.", null: "Kayıt var." },
        n: "Yalnız metin saklanır.",
        i: "Saklanan değerlerin türü tektir.",
      },
      {
        s: "Hangisi localStorage için uygun değildir?",
        d: "Kullanıcının parolası",
        y: {
          "Seçilen tema": "Gizli değildir; uygundur.",
          "Yarım kalan yorum": "Kaybolması sorun olmayan taslak uygundur.",
        },
        n: "Sayfadaki her kod kaydı okuyabilir.",
        i: "Hangisi başkasının eline geçmemeli?",
      },
      {
        s: "İlk açılışta getItem('gorevler') ne döndürür?",
        d: "null",
        y: {
          "[]": "Boş diziyi sen vermelisin.",
          undefined: "getItem kayıt yoksa null verir.",
        },
        n: "Kayıt yoksa null gelir; ?? ile varsayılan verilir.",
        i: "Henüz hiçbir şey saklanmadı.",
      },
    ],
    cikti: [
      (r) => {
        const n = int(r, 1, 9);
        return {
          k: `
          localStorage.setItem('puan', ${n});
          const p = localStorage.getItem('puan');
          console.log(p + 1, typeof p);
          `,
          c: `${n}1 string`,
          n: "Saklanan değer metin olarak gelir.",
          i: "p'nin türü nedir?",
          t: [[`${n + 1} number`, "localStorage sayıyı metne çevirir."]],
        };
      },
      {
        k: `
        const l = JSON.parse(localStorage.getItem('liste')) ?? [];
        l.push('A');
        localStorage.setItem('liste', JSON.stringify(l));
        console.log(localStorage.getItem('liste'));
        `,
        c: '["A"]',
        n: "Kayıt boş olduğu için liste [] ile başlar; JSON metni yazılır.",
        i: "JSON metninde tırnaklar çifttir.",
      },
      {
        k: `
        localStorage.setItem('a', 'x');
        localStorage.setItem('a', 'y');
        console.log(localStorage.length, localStorage.getItem('a'));
        `,
        c: "1 y",
        n: "Aynı anahtara yazmak eskisinin yerine geçer.",
        i: "Kaç ayrı anahtar var?",
        t: [["2 y", "Aynı anahtar yeni kayıt açmaz."]],
      },
    ],
    bosluk: [
      {
        s: "Ayarları metne çevirip sakla.",
        k: `
        const ayar = { boyut: 14 };
        localStorage.setItem('ayar', ___(ayar));
        console.log(JSON.parse(localStorage.getItem('ayar')).boyut);
        `,
        a: [["JSON.stringify"]],
        c: "14",
        n: "Nesne JSON metni olarak saklanır.",
        i: "Son satırdaki işlemin tersi.",
        t: [[0, ["String"], "[object Object] saklanır; parse hata verir."]],
      },
      {
        s: "Kayıt yoksa 'açık' kullan.",
        k: `
        const tema = localStorage.getItem('tema') ___ 'açık';
        console.log(tema);
        `,
        a: [["??", "||"]],
        c: "açık",
        n: "Kayıt yoksa null gelir; ?? yedeği verir.",
        i: "İki soru işareti.",
      },
      {
        s: "Tek kaydı sil.",
        k: `
        localStorage.setItem('gecici', '1');
        localStorage.___('gecici');
        console.log(localStorage.getItem('gecici'));
        `,
        a: [["removeItem"]],
        c: "null",
        n: "removeItem verilen anahtarı siler.",
        i: "setItem ve getItem gibi biter.",
        t: [[0, ["deleteItem"], "Böyle bir metot yok; adı removeItem."]],
      },
    ],
    kaynaklar: [
      api("Window/localStorage", "localStorage"),
      api(
        "Web_Storage_API/Using_the_Web_Storage_API",
        "Using the Web Storage API",
      ),
    ],
  }),
  ...EK,
);
