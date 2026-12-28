/* 0.9.6 tasarım prototipleri: üç tasarımın ortak verisi, gezinmesi ve kod boyaması.
   Bu dosyalar yalnız görünüm denemesidir; uygulamaya bağlı değildir, kayıt tutmaz, kod çalıştırmaz. */
const PB = {
  ekranlar: [
    ["ana", "Ana sayfa"], ["egitim", "Eğitimler"], ["ders", "Ders"], ["cpp", "C++ laboratuvarı"],
    ["web", "Web laboratuvarı"], ["ogretmen", "Öğretmen"], ["harita", "Öğrenme haritası"],
  ],
  egitimler: [
    { id: "asm8086", ad: "Assembly 8086", ders: 67, biten: 12, ne: "Yazmaçlar, bellek ve komutlar", son: "Yığın: PUSH ve POP" },
    { id: "cpp", ad: "C++", ders: 87, biten: 31, ne: "İlk programdan veri yapılarına", son: "Diziler" },
    { id: "tsql", ad: "SQL Server", ders: 65, biten: 22, ne: "Tablo, sorgu ve tasarım", son: "LEFT JOIN" },
    { id: "javascript", ad: "JavaScript", ders: 60, biten: 4, ne: "Sayfaya davranış kazandır", son: "Değişkenler" },
    { id: "web", ad: "HTML ve CSS", ders: 73, biten: 18, ne: "Sayfa kur, yerleştir, biçimle", son: "Flexbox" },
  ],
  moduller: [
    ["İlk program", 6, 6], ["Değişkenler", 7, 7], ["İşlemler", 5, 5], ["Koşullar", 4, 4], ["Döngüler", 6, 6],
    ["Diziler", 7, 3], ["Fonksiyonlar", 6, 0], ["Hata bulma", 4, 0], ["Pointer", 5, 0], ["Dinamik bellek", 4, 0], ["Sınıflar", 7, 0], ["Kalıtım", 5, 0],
  ],
  cpp: `#include <iostream>

int main() {
    int sure[4] = {12, 9, 15, 11};
    int toplam = 0;
    for (int i = 0; i < 4; i++) {
        toplam += sure[i];
    }
    std::cout << "Toplam: " << toplam << '\\n';
}`,
  html: `<article class="kart">
  <h2>Akşam koşusu</h2>
  <p>Salı 18.30, göl kıyısı</p>
  <a href="#katil">Katıl</a>
</article>`,
  css: `.kart {
  padding: 24px;
  border-radius: 12px;
  background: #17324d;
  color: white;
}`,
  sohbet: [
    ["ogrenci", "Döngü neden i < 4 ile bitiyor, i <= 4 yazsam ne olur?"],
    ["ogretmen", "Dizinin dört elemanı var ve sıraları 0, 1, 2, 3. i <= 4 yazarsan döngü beşinci bir elemana, sure[4] adresine de bakar. O yer dizinin dışında kalır; C++ orada ne okunacağını tanımlamaz."],
    ["ogrenci", "Peki eleman sayısı değişirse?"],
    ["ogretmen", "Sayıyı elle yazma. std::size(sure) dizinin eleman sayısını verir. Önce sen dene: koşulu nasıl değiştirirdin?"],
  ],
  sureler: [12, 9, 15, 11],
};
const $ = (s, k = document) => k.querySelector(s);
const kacir = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
/** Küçük kod boyayıcı: metin, yorum, anahtar sözcük, sayı. */
const boya = (kod) => kacir(kod).replace(
  /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\/\/.*|;.*$)|\b(int|for|return|const|class|href|include|std|main)\b|(#?\b\d[\da-f]*(?:px)?\b)/gm,
  (t, m, y, a, s) => m ? `<i class="m">${t}</i>` : y && y.startsWith("//") ? `<i class="y">${t}</i>` : a ? `<i class="a">${t}</i>` : s ? `<i class="s">${t}</i>` : t);
const satirli = (kod, vurgu) => kod.split("\n").map((s, i) => `<span class="satir${i + 1 === vurgu ? " etkin" : ""}"><b>${i + 1}</b><code>${boya(s) || " "}</code></span>`).join("");
const yuzde = (e) => Math.round((e.biten / e.ders) * 100);

function baslat(sayfalar, cerceve) {
  const kok = $("#uygulama");
  const tema = localStorage.getItem("pb-prototip-tema") ?? document.documentElement.dataset.ilk ?? "koyu";
  document.documentElement.dataset.tema = tema;
  const ciz = () => {
    const id = PB.ekranlar.some(([x]) => x === location.hash.slice(1)) ? location.hash.slice(1) : "ana";
    document.body.dataset.ekran = id;
    kok.innerHTML = cerceve(id, sayfalar[id]());
    document.title = `${document.documentElement.dataset.ad}: ${PB.ekranlar.find(([x]) => x === id)[1]}`;
    const adimlar = $("[data-canli]");
    if (adimlar) canli(adimlar);
  };
  addEventListener("hashchange", () => { ciz(); $("main")?.scrollTo(0, 0); scrollTo(0, 0); });
  addEventListener("click", (e) => {
    if (e.target.closest("[data-tema-dugme]")) {
      const y = document.documentElement.dataset.tema === "koyu" ? "acik" : "koyu";
      document.documentElement.dataset.tema = y;
      localStorage.setItem("pb-prototip-tema", y);
    }
  });
  ciz();
}
/** Dizi canlandırması: kutuları ve toplamı adım adım gösterir. */
function canli(e) {
  let i = 1;
  const goster = () => {
    e.querySelectorAll("[data-kutu]").forEach((k, n) => { k.dataset.durum = n < i ? "gecti" : n === i ? "simdi" : "bekler"; });
    $("[data-adim]", e).textContent = i < 4 ? `i = ${i}. sure[${i}] okunuyor: ${PB.sureler[i]}` : "i = 4. Koşul yanlış, döngü bitti.";
    $("[data-toplam]", e).textContent = PB.sureler.slice(0, i + 1).reduce((a, b) => a + b, 0);
    $("[data-geri]", e).disabled = i === 0;
    $("[data-ileri]", e).disabled = i === 4;
  };
  $("[data-geri]", e).onclick = () => { i--; goster(); };
  $("[data-ileri]", e).onclick = () => { i++; goster(); };
  goster();
}
const dizi = () => PB.sureler.map((s, n) => `<div data-kutu><small>sure[${n}]</small><strong>${s}</strong></div>`).join("");
const canlandirma = () => `<div class="canli" data-canli>
  <div class="dizi">${dizi()}</div>
  <p class="toplam">toplam <strong data-toplam></strong></p>
  <p class="adim" data-adim aria-live="polite"></p>
  <div class="dugmeler"><button data-geri>Geri</button><button data-ileri class="ana">Sonraki adım</button></div>
</div>`;
const onizleme = () => `<div class="onizleme"><article><h2>Akşam koşusu</h2><p>Salı 18.30, göl kıyısı</p><a href="#web">Katıl</a></article></div>`;
