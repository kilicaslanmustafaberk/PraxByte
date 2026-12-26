/**
 * Web projelerinin örnek çözümden farklı ama doğru çözümleri (0.9.5). Yalnız görev metinlerine bakılarak yazıldı.
 * Denetimlerin tek bir yazım biçimini dayatmadığını gösterir: bunlardan biri reddedilirse denetim gevşetilir ya da
 * görev metni o koşulu açıkça söyler.
 */
export const SECENEKLER = {
	tanitim: {
		html: `<header><h1>Çınar Kitaplığı</h1></header>
<main>
<p>Her yaştan okura açık, gönüllülerle yürüyen bir mahalle kitaplığı.</p>
<p><img src="kitap.svg" alt="Kırmızı kapaklı bir kitap" width="120" height="160"></p>
<section><h2>Çalışma saatleri</h2><ol><li>Salı 10.00-18.00</li><li>Perşembe 10.00-18.00</li><li>Cumartesi 11.00-16.00</li></ol></section>
</main>`,
		css: `header, main { width: min(90%, 40rem); margin-inline: auto; }`,
		js: "",
	},
	urunler: {
		css: `.urunler { padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 1rem; }
.kart { box-sizing: border-box; flex: 0 0 100%; padding: 1em; box-shadow: none; border: thin dashed gray; }
.fiyat { font-weight: 600; color: rgb(20 60 40); }
@media (width >= 800px) { .kart { flex-basis: calc((100% - 2rem) / 3); } }`,
	},
	form: {
		html: `<main><h1>Atölye kaydı</h1>
<form id="kayit" novalidate>
<p><label>Ad <input id="ad" name="ad" autocomplete="name"></label></p>
<p><label>E-posta <input id="eposta" name="eposta" type="email"></label></p>
<button type="submit">Kaydol</button></form><p id="durum" role="status"></p></main>`,
		css: `input { height: 3rem; box-sizing: border-box; } label { display: flex; flex-direction: column; }`,
		js: `const durum = document.getElementById('durum');
document.getElementById('kayit').addEventListener('submit', function (e) {
  e.preventDefault();
  const ad = document.getElementById('ad').value.trim();
  const posta = document.getElementById('eposta').value;
  if (ad === '') durum.innerText = 'Adını yaz.';
  else if (posta.indexOf('@') === -1) durum.innerText = 'E-posta adresini denetle.';
  else durum.innerText = 'Teşekkürler, ' + ad + '.';
});`,
	},
	pano: {
		css: `#pano { display: flex; flex-direction: column; }
#pano section { flex: 1 1 0; min-width: 0; }
@media (min-width: 48rem) { #pano { flex-direction: row; gap: 1rem; } }`,
		js: `const sutunlar = ['yapilacak', 'suruyor', 'bitti'];
document.querySelector('#ekle').addEventListener('submit', (olay) => {
  olay.preventDefault();
  const kutu = document.querySelector('#is');
  if (kutu.value.trim() === '') return;
  const li = document.createElement('li');
  const yazi = document.createElement('span');
  yazi.textContent = kutu.value.trim();
  const d = document.createElement('button');
  d.type = 'button';
  d.textContent = 'İlerlet';
  let yer = 0;
  d.addEventListener('click', () => {
    yer = yer + 1;
    document.getElementById(sutunlar[yer]).appendChild(li);
    if (yer === 2) d.remove();
  });
  li.appendChild(yazi);
  li.appendChild(d);
  document.getElementById('yapilacak').appendChild(li);
  kutu.value = '';
});`,
	},
	menu: {
		html: `<h1>İçecekler</h1>
<table><caption>Fiyat listesi</caption>
<thead><tr><th scope="col">İçecek</th><th scope="col">Küçük</th><th scope="col">Büyük</th></tr></thead>
<tbody>
<tr><th scope="row">Çay</th><td>25 TL</td><td>40 TL</td></tr>
<tr><th scope="row">Filtre kahve</th><td>70 TL</td><td>90 TL</td></tr>
<tr><th scope="row">Limonata</th><td>65 TL</td><td>85 TL</td></tr>
</tbody></table>`,
		css: `td { text-align: end; padding: 0.5rem 1rem; } th { text-align: start; padding: 0.5rem 1rem; }`,
	},
	onarim: {
		html: `<main><h1>Çevre şenliği</h1>
<img src="dag.svg" alt="Karlı iki dağ ve önünde yeşil tepeler">
<p class="bilgi">Cumartesi 14.00’te Göl Parkı’nda buluşuyoruz.</p>
<p><a href="#atolyeler">Atölyelerin listesine geç</a></p>
<h2 id="atolyeler">Atölyeler</h2><ul><li>Geri dönüşüm</li><li>Fidan dikimi</li></ul></main>`,
		css: `* { box-sizing: border-box; } body { margin: 0; }
main { width: 100%; max-width: 60rem; padding: 1rem; }
img { width: 100%; height: auto; display: block; }
.bilgi { color: #333; font-size: 1.125em; }`,
	},
	sorular: {
		html: `<h1>Sık sorulanlar</h1>
<div class="soru"><h2><button type="button" aria-expanded="false" aria-controls="y1">Bone zorunlu mu?</button></h2><p id="y1" style="display: none">Evet, havuza bonesiz girilmez.</p></div>
<div class="soru"><h2><button type="button" aria-expanded="false" aria-controls="y2">Kaç yaşından başlanır?</button></h2><p id="y2" style="display: none">Altı yaşını dolduran herkes katılabilir.</p></div>`,
		js: `for (const d of document.querySelectorAll('.soru button')) {
  d.addEventListener('click', () => {
    const p = document.getElementById(d.getAttribute('aria-controls'));
    const acik = d.getAttribute('aria-expanded') === 'true';
    d.setAttribute('aria-expanded', acik ? 'false' : 'true');
    p.style.display = acik ? 'none' : 'block';
  });
}`,
	},
	hesap: {
		html: `<h1>Hesabı bölüş</h1>
<form id="hesap">
<div><label for="tutar">Tutar (TL)</label> <input id="tutar" type="number" min="0" step="0.01"></div>
<div><label for="kisi">Kişi sayısı</label> <input id="kisi" type="number" min="1"></div>
</form><p id="sonuc" aria-live="polite"></p>`,
		css: `#hesap div { width: 100%; } @media (min-width: 600px) { #hesap { display: flex; } #hesap div { width: 50%; } }`,
		js: `const tutar = document.getElementById('tutar');
const kisi = document.getElementById('kisi');
const sonuc = document.getElementById('sonuc');
function hesapla() {
  const t = Number(tutar.value);
  const n = Number(kisi.value);
  if (!tutar.value || !kisi.value) { sonuc.textContent = ''; return; }
  if (n < 1) { sonuc.textContent = 'En az bir kişi yazmalısın.'; return; }
  sonuc.textContent = 'Kişi başı ' + (Math.ceil((t * 100) / n) / 100).toFixed(2) + ' TL';
}
document.getElementById('hesap').addEventListener('input', hesapla);`,
	},
	galeri: {
		html: `<h1>Gezi fotoğrafları</h1>
<div class="galeri">
<figure><img src="deniz.svg" alt="Yelkenli tekne"><figcaption>Tekne</figcaption></figure>
<figure><img src="dag.svg" alt="Karlı dağlar"><figcaption>Dağ</figcaption></figure>
<figure><img src="kitap.svg" alt="Kapalı bir kitap"><figcaption>Kitap</figcaption></figure>
<figure><img src="kahve.svg" alt="Sıcak kahve fincanı"><figcaption>Kahve</figcaption></figure>
</div>`,
		css: `.galeri { display: flex; flex-wrap: wrap; justify-content: space-between; }
figure { width: 48%; margin: 0 0 1rem; }
img { width: 100%; height: auto; aspect-ratio: 1.3333; object-fit: cover; }
@media (max-width: 500px) { figure { width: 100%; } }`,
	},
	iskelet: {
		css: `body { margin: 0; }
header { grid-area: a; position: sticky; top: 0; background-color: rgb(0 51 102); color: white; }
nav { grid-area: b; } main { grid-area: c; } footer { grid-area: d; }
.sayfa { display: grid; grid-template: "a" "b" "c" "d" / 1fr; }
@media (min-width: 600px) { .sayfa { grid-template: "a a" auto "b c" 1fr "d d" auto / 12.5rem auto; } }`,
	},
	uyelik: {
		css: `:root { --ana: rgb(120 30 60); }
h1 { font-size: 24px; } @media (min-width: 800px) { h1 { font-size: 2.75rem; } }
.kartlar { display: flex; flex-direction: column; gap: 1rem; }
@media (min-width: 700px) { .kartlar { flex-direction: row; } .kart { flex: 1; } }
.kart { position: relative; padding: 24px; border: 1px solid #b9c4bd; }
.etiket { position: absolute; inset: 0 0 auto auto; background: gold; }
.ucret { color: var(--ana); }
ul { list-style: none; padding-left: 1.5em; } li::before { content: "✓"; margin-left: -1.5em; display: inline-block; width: 1.5em; }
button { background-color: var(--ana); color: white; }`,
	},
	tarif: {
		html: `<main><article><header><h1>Mercimek çorbası tarifi</h1><p><time datetime="PT40M">Yaklaşık 40 dk</time></p></header>
<section><h2>Malzemeler</h2><ul><li>Mercimek</li><li>Soğan</li><li>Su</li></ul></section>
<section><h2>Yapılışı</h2><ol><li>Önce mercimeği yıka</li><li>Kavur</li><li>Pişir</li></ol></section>
<aside><strong>Dikkat: tencere sıcak!</strong></aside></article></main>`,
		css: `main { width: min(100%, 60ch); }`,
	},
	ozgecmis: {
		html: `<header><h1>Derya</h1><p>Öğrenci</p></header>
<main><section><h2>İletişim</h2><ul><li><a href="tel:02120000000">Ara</a></li><li><a href="mailto:derya@ornek.test">Yaz</a></li></ul></section>
<section><h2>Eğitim</h2></section><section><h2>Projeler</h2></section></main>`,
		css: `header { background-color: black; color: white; } main { display: grid; gap: 1rem; } section { padding: 1rem 2rem; border-bottom: medium double green; }`,
	},
	program: {
		html: `<h1>Program</h1><figure><table><caption>Kurslar</caption><thead><tr><th scope="col">Saat</th><th scope="col">Pzt</th><th scope="col">Çar</th><th scope="col">Cmt</th></tr></thead>
<tr><th scope="row">10.00</th><td rowspan="2">Dikiş</td><td>Bilgisayar</td><td>Satranç</td></tr><tr><th scope="row">11.00</th><td>Resim</td><td>Halk oyunları</td></tr></table></figure>`,
		css: `figure { margin: 0; overflow: scroll; } table { width: 600px; border-collapse: collapse; } td, th { border-bottom: 2px solid; }`,
	},
	yazi: {
		html: `<div class="sayfa"><nav aria-label="Bölümler"><a href="#tarih">Tarihi</a> <a href="#bugun">Bugünü</a></nav>
<article><h1>Değirmen</h1><section><h2 id="tarih">Tarihi</h2><p>${"Değirmen uzun yıllar çevredeki köylerin ununu öğüttü. ".repeat(5)}</p><blockquote>Sesini duyardık.</blockquote></section><section><h2 id="bugun">Bugünü</h2><p>Yeniden açıldı.</p></section></article></div>`,
		css: `article p, article h1, article h2 { max-width: 38em; } article { font-size: 18px; line-height: 28px; }
nav { background: #eee; } blockquote { border-left: thick solid; padding-left: 1em; }
@media (min-width: 60em) { .sayfa { display: flex; flex-direction: row-reverse; gap: 2em; } article { flex: 1; } nav { flex: 0 0 200px; position: sticky; top: 0; align-self: flex-start; } }`,
	},
	gezinme: {
		html: `<header><b>Çamlı</b><nav aria-label="Bölümler"><ul><li><a aria-current="page" href="#ana">Ana sayfa</a></li><li><a href="#h">Hizmetler</a></li><li><a href="#d">Duyurular</a></li><li><a href="#i">İletişim</a></li></ul></nav></header><main id="ana"></main>`,
		css: `ul { list-style: none; padding: 0; display: flex; flex-wrap: wrap; } a { display: inline-flex; align-items: center; min-height: 48px; padding: 0 .75rem; text-decoration: none; } a[aria-current] { text-decoration: underline; }`,
	},
	tema: {
		html: `<main><h1>Nöbetçi eczaneler</h1><p class="kart">Çınar Eczanesi</p><button id="tema" type="button" aria-pressed="false">Koyu tema</button></main>`,
		css: `:root { --zemin: white; --yazi: black; } [data-tema="koyu"] { --zemin: rgb(20 20 40); --yazi: white; }
body, .kart, button { background-color: var(--zemin); color: var(--yazi); }`,
		js: `const d = document.getElementById('tema'); let koyu = false;
d.onclick = () => { koyu = !koyu; document.body.dataset.tema = koyu ? 'koyu' : 'acik'; d.setAttribute('aria-pressed', String(koyu)); };`,
	},
	koltuk: {
		html: `<h1>Koltuk seç</h1><form id="salon">${["A1", "A2", "A3", "A4", "B1", "B2", "B3", "B4"].map((x) => `<label${x === "A3" ? ' class="dolu"' : ""}><input type="checkbox" value="${x}"${x === "A3" ? " disabled" : ""}> ${x}</label>`).join("")}</form><p id="ozet" aria-live="polite">Koltuk seçilmedi.</p>`,
		css: `#salon { display: flex; flex-wrap: wrap; } label { flex: 0 0 25%; } .dolu { color: gray; }`,
		js: `const secilen = new Set(); const ozet = document.querySelector('#ozet');
for (const kutu of document.querySelectorAll('#salon input')) kutu.addEventListener('change', () => {
  if (kutu.checked) secilen.add(kutu.value); else secilen.delete(kutu.value);
  if (!secilen.size) ozet.textContent = 'Koltuk seçilmedi.';
  else ozet.textContent = [...secilen].join(' ve ') + ' seçildi. Adet: ' + secilen.size + ', tutar: ' + secilen.size * 150;
});`,
	},
	katalog: {
		html: `<h1>Katalog</h1><label>Ara <input id="ara"></label><output id="sayi"></output><ul id="liste"></ul>`,
		js: `const K = [['İnce Memed', 'Yaşar Kemal'], ['Kürk Mantolu Madonna', 'Sabahattin Ali'], ['Tutunamayanlar', 'Oğuz Atay'], ['Kuyucaklı Yusuf', 'Sabahattin Ali']];
const liste = document.querySelector('#liste');
for (const k of K) { const li = document.createElement('li'); li.textContent = k.join(' - '); liste.append(li); }
document.querySelector('#ara').addEventListener('input', (e) => {
  const q = e.target.value.toLocaleLowerCase('tr'); let n = 0;
  for (const li of document.querySelectorAll('#liste li')) { const uyar = li.textContent.toLocaleLowerCase('tr').includes(q); li.hidden = !uyar; if (uyar) n++; }
  document.querySelector('#sayi').textContent = n ? n + ' sonuç' : 'Bulunamadı';
});`,
	},
	gosterge: {
		html: `<h1>Satış</h1><section id="grafik" aria-hidden="true"></section><table><caption>Satış</caption><tbody id="satirlar"></tbody></table><output id="toplam"></output>`,
		css: `#grafik { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; align-items: end; height: 200px; } .cubuk { background: green; }`,
		js: `const V = [['Ocak', 40], ['Şubat', 60], ['Mart', 80], ['Nisan', 20]]; let t = 0;
V.forEach(([ay, n]) => {
  t += n;
  const c = document.createElement('span'); c.classList.add('cubuk'); c.style.height = n * 200 / 80 + 'px'; document.querySelector('#grafik').appendChild(c);
  document.querySelector('#satirlar').insertAdjacentHTML('beforeend', '<tr><th scope="row">' + ay + '</th><td>' + n + '</td></tr>');
});
document.querySelector('#toplam').textContent = 'Toplam ' + t;`,
	},
	basvuru: {
		html: `<h1>Burs</h1><form id="basvuru"><div id="adim1"><label>Ad <input id="ad"></label><button type="button" id="ileri">İleri</button></div>
<div id="adim2" class="gizli"><label>Okul <input id="okul"></label><button type="button" id="geri">Geri</button><button>Başvur</button></div></form><p id="durum" aria-live="polite"></p>`,
		css: `.gizli { display: none; } input, button { height: 3rem; box-sizing: border-box; }`,
		js: `const sec = (s) => document.querySelector(s);
const degis = () => { sec('#adim1').classList.toggle('gizli'); sec('#adim2').classList.toggle('gizli'); };
sec('#ileri').onclick = () => { if (sec('#ad').value.trim()) degis(); else sec('#durum').textContent = 'Adını yazmadın.'; };
sec('#geri').onclick = degis;
sec('#basvuru').onsubmit = (e) => { e.preventDefault(); sec('#durum').textContent = sec('#ad').value + ' / ' + sec('#okul').value; };`,
	},
};
