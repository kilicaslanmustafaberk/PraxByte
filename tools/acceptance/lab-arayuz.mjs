// 0.6C.14H hibrit laboratuvar arayüzü masaüstü kabulü. Üretim EXE'si yalıtılmış ayar ve veri
// klasörleriyle açılır; WebView2 uzak hata ayıklama bağlantısı (CDP) üzerinden gerçek klavye ve
// fare olayları (Input.dispatchKeyEvent / dispatchMouseEvent / insertText) gönderilir. Profil
// oluşturma dışında Tauri köprüsü doğrudan çağrılmaz; denetimler ekrandaki DOM'dan okunur.
// Ekran görüntüleri Page.captureScreenshot ile alınır; çözünürlükler Emulation ile öykünülür
// (fiziksel ekran değil, görünüm alanı boyutu).
//
// Kullanım: node tools/acceptance/lab-arayuz.mjs <exe> <TEMP altı çalışma klasörü> <ekran klasörü>
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { cdpBaslat, cdpCikis, sleep } from "./lab-cdp.mjs";

const [EXE, WORK, EKRAN] = process.argv.slice(2);
if (!EXE || !WORK || !EKRAN) {
  console.error(
    "Kullanım: node lab-arayuz.mjs <exe> <çalışma klasörü> <ekran klasörü>",
  );
  process.exit(2);
}
rmSync(WORK, { recursive: true, force: true });
mkdirSync(join(WORK, "temp"), { recursive: true });
mkdirSync(EKRAN, { recursive: true });

const sonuc = [];
let hataSayisi = 0;
function denetle(ad, kosul, ayrinti = "") {
  sonuc.push({ ad, gecti: !!kosul, ayrinti: String(ayrinti).slice(0, 300) });
  if (!kosul) hataSayisi += 1;
  console.log(
    `${kosul ? "geçti" : "KALDI"}  ${ad}${kosul ? "" : `  ${ayrinti}`}`,
  );
}
const olcum = {};

function baslat(exe = EXE) {
  return cdpBaslat(exe, {
    env: {
      ...process.env,
      PRAXBYTE_AYAR_KLASORU: join(WORK, "ayarlar"),
      PRAXBYTE_VERI_KLASORU: join(WORK, "veri"),
      TEMP: join(WORK, "temp"),
      TMP: join(WORK, "temp"),
    },
    udf: join(WORK, "udf"),
  });
}

// ------------------------------------------------------------------ CDP yardımcıları
const J = JSON.stringify;
async function d(a, ifade) {
  const v = await a.deger(ifade);
  if (v?.hata) throw new Error(`${ifade}: ${J(v.hata)}`);
  return v?.ok;
}
async function bekle(a, ifade, ms = 10000) {
  const t = performance.now();
  while (performance.now() - t < ms) {
    try {
      const v = await d(a, ifade);
      if (v) return v;
    } catch {}
    await sleep(40);
  }
  return null;
}
const metin = (a, sel) =>
  d(a, `document.querySelector(${J(sel)})?.textContent ?? null`);
async function merkez(a, sel) {
  return d(
    a,
    `(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({block:"nearest"}); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`,
  );
}
async function fare(a, x, y) {
  for (const type of ["mousePressed", "mouseReleased"])
    await a.gonder("Input.dispatchMouseEvent", {
      type,
      x,
      y,
      button: "left",
      clickCount: 1,
    });
}
async function tikla(a, sel) {
  const m = await merkez(a, sel);
  if (!m) throw new Error(`öğe yok: ${sel}`);
  await fare(a, m.x, m.y);
  await sleep(60);
}
const KOD = {
  F5: 116,
  F6: 117,
  F7: 118,
  F8: 119,
  F9: 120,
  F10: 121,
  Enter: 13,
  Home: 36,
  End: 35,
};
async function tus(a, key, { shift = false, ctrl = false } = {}) {
  const modifiers = (ctrl ? 2 : 0) | (shift ? 8 : 0);
  const kod = KOD[key];
  // Enter metin üreten tuştur: keyDown + "\r" (form gönderimi ve editör satır sonu için).
  const metinli = key === "Enter";
  for (const type of [metinli ? "keyDown" : "rawKeyDown", "keyUp"])
    await a.gonder("Input.dispatchKeyEvent", {
      type,
      key,
      code: key,
      windowsVirtualKeyCode: kod,
      nativeVirtualKeyCode: kod,
      modifiers,
      ...(metinli && type === "keyDown"
        ? { text: "\r", unmodifiedText: "\r" }
        : {}),
    });
  await sleep(30);
}
async function tumunuSec(a) {
  for (const type of ["rawKeyDown", "keyUp"])
    await a.gonder("Input.dispatchKeyEvent", {
      type,
      key: "a",
      code: "KeyA",
      windowsVirtualKeyCode: 65,
      modifiers: 2,
      commands: type === "rawKeyDown" ? ["selectAll"] : [],
    });
}
async function yaz(a, s) {
  await a.gonder("Input.insertText", { text: s });
  await sleep(50);
}
async function editoreOdaklan(a) {
  await tikla(
    a,
    ".pb-editor-host .cm-content, .pb-editor-host .monaco-editor .view-lines",
  );
}
/** Editör metnini değiştirir: tümünü seç + tek metin girişi (Enter tuşu tamamlama önerisini
 *  kabul edebileceği için satırlar tek seferde gönderilir). */
async function editorMetni(a, kod) {
  await editoreOdaklan(a);
  await tumunuSec(a);
  await yaz(a, kod);
  await sleep(150);
}
async function tiklaMetin(a, sel, yazi) {
  const m = await d(
    a,
    `(() => { const e = [...document.querySelectorAll(${J(sel)})].find(x => x.textContent.trim() === ${J(yazi)}); if (!e) return null; e.scrollIntoView({block:"nearest"}); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`,
  );
  if (!m) throw new Error(`öğe yok: ${sel} "${yazi}"`);
  await fare(a, m.x, m.y);
  await sleep(80);
}
async function ekran(a, ad) {
  const r = await a.gonder("Page.captureScreenshot", { format: "png" });
  if (r.result?.data)
    writeFileSync(
      join(EKRAN, `${ad}.png`),
      Buffer.from(r.result.data, "base64"),
    );
}
async function boyutla(a, width, height) {
  await a.gonder("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await sleep(400);
}
const boyutSifirla = (a) =>
  a.gonder("Emulation.clearDeviceMetricsOverride", {});

const durum = (a) => metin(a, ".lab-durum");
const dugmeEtkin = (a, islem) =>
  d(
    a,
    `document.querySelector('[data-islem="${islem}"]')?.getAttribute("aria-disabled") === "false"`,
  );
const yazmac = (a, ad) =>
  d(
    a,
    `document.querySelector('[data-yazmac="${ad}"] .lab-deger')?.textContent ?? null`,
  );
async function sekme(a, ad) {
  await tikla(a, `#lab-sekme-${ad}`);
  await sleep(150);
}
/** Makine kodu tablosunda sıradaki komutun satırı. */
async function siradakiSatir(a) {
  await sekme(a, "makine");
  await bekle(
    a,
    `document.querySelector('.lab-makine tr[aria-current="step"]')`,
    3000,
  );
  const v = await metin(a, '.lab-makine tr[aria-current="step"] td');
  return v === null ? null : Number(v);
}
async function adimBekle(a, onceki) {
  return bekle(
    a,
    `(() => { const t = [...document.querySelectorAll(".pb-statusbar span")].map(s => s.textContent).find(x => /^Adım \\d+/.test(x)); return t && t !== ${J(onceki)} ? t : null; })()`,
    5000,
  );
}
const adimMetni = (a) =>
  d(
    a,
    `[...document.querySelectorAll(".pb-statusbar span")].map(s => s.textContent).find(x => /^Adım \\d+/.test(x)) ?? null`,
  );

async function tekAdim(a, tusAdi = "F8", opt = {}) {
  const once = await adimMetni(a);
  const t = performance.now();
  await tus(a, tusAdi, opt);
  await adimBekle(a, once);
  return performance.now() - t;
}

/** Oluk tıklaması: CodeMirror'da laboratuvar oluğu, Monaco'da satır numarası. */
async function olukTikla(a, editor, satir) {
  const m = await d(
    a,
    editor === "codemirror"
      ? `(() => { const n = [...document.querySelectorAll(".cm-lineNumbers .cm-gutterElement")].find(e => e.textContent === "${satir}"); const g = document.querySelector(".cm-pb-debug-gutter"); if (!n || !g) return null; const r = n.getBoundingClientRect(), q = g.getBoundingClientRect(); return { x: q.left + q.width / 2, y: r.top + r.height / 2 }; })()`
      : `(() => { const n = [...document.querySelectorAll(".monaco-editor .line-numbers")].find(e => e.textContent.trim() === "${satir}"); if (!n) return null; const r = n.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`,
  );
  if (!m) throw new Error(`oluk bulunamadı: ${satir}`);
  await fare(a, m.x, m.y);
  await sleep(150);
}

const PROGRAM = `org 100h
mov ax, 10
mov bx, 5
add ax, bx
mov di, 200h
stosw
push ax
call alt
pop cx
mov dx, 60h
mov al, 41h
out dx, al
hlt
alt:
inc bx
ret`;

// ------------------------------------------------------------------ Senaryo
async function profilAc(a, ad) {
  await bekle(a, `document.querySelector(".pb-profile-card, .pb-rail")`, 15000);
  const kart = await d(
    a,
    `!!document.querySelector('.pb-profile-card[aria-label^="${ad}"]')`,
  );
  if (kart) await tikla(a, `.pb-profile-card[aria-label^="${ad}"]`);
  return bekle(
    a,
    `!!document.querySelector('[aria-label="Assembly 8086 laboratuvarı"]')`,
    15000,
  );
}
async function labAc(a) {
  await tikla(a, '[aria-label="Assembly 8086 laboratuvarı"]');
  return bekle(
    a,
    `document.querySelector(".lab-arac") && document.querySelector(".pb-editor-host .cm-content, .pb-editor-host .monaco-editor") && /Derlenmedi|Hazır/.test(document.querySelector(".lab-durum")?.textContent ?? "")`,
    20000,
  );
}

async function senaryo(a, editor, on) {
  const E = (s) => `[${editor}] ${s}`;
  const sec = (ad) => (editor === "codemirror" ? ad : `m-${ad}`);

  denetle(
    E(
      "araç çubuğu: 9 görünür komut (Çalıştır/Devam et duruma göre aynı yerde)",
    ),
    (await d(
      a,
      `document.querySelectorAll(".lab-arac [data-islem]").length`,
    )) === 9,
  );
  denetle(
    E("kimlik: NASM 3.02 ve MartyPC görünür"),
    /NASM 3\.02.*MartyPC/.test((await metin(a, ".lab-kimlik")) ?? ""),
  );
  denetle(
    E("ilk durum Derlenmedi, Çalıştır kapalı ve nedenli"),
    /Derlenmedi/.test(await durum(a)) &&
      !(await dugmeEtkin(a, "calistir")) &&
      /derleyin/.test(
        await d(a, `document.querySelector('[data-islem="calistir"]').title`),
      ),
  );
  if (on) await ekran(a, sec("01-ilk-acilis"));

  // Yeni dosya oluştur (onaylı pencere).
  await tikla(a, '[aria-label="Yeni dosya"]');
  await bekle(a, `document.getElementById("lab-ad-girdi")`);
  await tikla(a, "#lab-ad-girdi");
  await tumunuSec(a);
  await yaz(a, `deneme-${editor}`);
  await tus(a, "Enter");
  const yeni = await bekle(
    a,
    `document.querySelector(".lab-oge[aria-current='true']")?.textContent.includes("deneme-${editor}.asm")`,
  );
  denetle(E("yeni dosya oluşturuldu ve açıldı"), yeni);

  await editorMetni(a, PROGRAM);
  await sleep(1200);
  const kaydedildi = await bekle(
    a,
    `[...document.querySelectorAll(".pb-statusbar span")].some(s => s.textContent === "Kaydedildi")`,
    8000,
  );
  denetle(E("kod yazıldı ve otomatik kaydedildi"), kaydedildi);
  if (on) await ekran(a, sec("02-assembly-kodu"));

  // Derle (F7).
  let t = performance.now();
  await tus(a, "F7");
  const hazir = await bekle(
    a,
    `/^Hazır/.test(document.querySelector(".lab-durum")?.textContent ?? "")`,
    15000,
  );
  olcum[E("derleme_ms")] = Math.round(performance.now() - t);
  denetle(E("F7 derler: Hazır"), hazir, await durum(a));
  await sekme(a, "sorunlar");
  denetle(
    E("Sorunlar: derleme başarılı, uyarı yok"),
    /Derleme başarılı.*uyarı yok/.test((await metin(a, ".lab-basari")) ?? ""),
    await metin(a, ".lab-sekme-icerik"),
  );
  denetle(
    E("CS:IP ...:0100"),
    /:0100$/.test(
      (await d(
        a,
        `document.querySelector('.lab-yazmac[title^="Fiziksel"] .lab-deger')?.textContent`,
      )) ?? "",
    ),
  );
  denetle(
    E("sıradaki komut işareti editörde"),
    await d(
      a,
      `!!document.querySelector(".cm-pb-dbg-current, .pb-dbg-current")`,
    ),
  );

  // Tek adımlar.
  const adimSure = [];
  adimSure.push(await tekAdim(a));
  denetle(
    E("F8: AX 000Ah ve değişim vurgusu"),
    (await yazmac(a, "ax")) === "000Ah" &&
      (await d(
        a,
        `!!document.querySelector('.lab-degisti[data-yazmac="ax"]')`,
      )),
  );
  denetle(
    E("Son işlem: MOV sabit değer açıklaması"),
    /10 \(000Ah\) değeri AX'e yazıldı/.test((await metin(a, ".lab-son")) ?? ""),
    await metin(a, ".lab-son"),
  );
  adimSure.push(await tekAdim(a));
  adimSure.push(await tekAdim(a));
  const eski = await metin(a, '[data-yazmac="ax"] .lab-eski');
  denetle(
    E("ADD: AX 000Ah → 000Fh gösterilir"),
    /000Ah → 000Fh/.test(eski ?? ""),
    eski,
  );
  const son = (await metin(a, ".lab-son")) ?? "";
  denetle(
    E("Son işlem: İşlem: 10 + 5 = 15"),
    son.includes("İşlem: 10 (000Ah) + 5 = 15 (000Fh)"),
    son,
  );
  if (on) await ekran(a, sec("03-adim-sonrasi-yazmaclar"));
  // Bayraklar: ADD sonrası PF/AF/ZF/SF/OF/CF belirlenir; ZF = 0.
  const zf = await metin(a, '[data-bayrak="ZF"] .lab-deger');
  const etki = await metin(a, '[data-bayrak="CF"] .lab-etki');
  denetle(
    E("bayraklar: ZF 0, CF sonuca göre ayarlandı"),
    zf === "0" && /ayarlandı|değişti/.test(etki ?? ""),
    `${zf} ${etki}`,
  );
  if (on) {
    await d(a, `document.getElementById("lab-bayrak-baslik").scrollIntoView()`);
    await ekran(a, sec("05-bayraklar"));
    await d(a, `document.getElementById("lab-yazmac-baslik").scrollIntoView()`);
  }
  // Alt yazmaçlar.
  await tikla(a, '[data-yazmac="ax"] .lab-ac');
  denetle(
    E("AX açılır: AH 00h, AL 0Fh"),
    (await yazmac(a, "ah")) === "00h" && (await yazmac(a, "al")) === "0Fh",
  );
  if (on) await ekran(a, sec("04-genel-ve-alt-yazmaclar"));
  // HEX/DEC/BIN.
  await tikla(a, ".lab-taban button:nth-child(3)");
  denetle(
    E("BIN: AX gruplu ikili"),
    (await yazmac(a, "ax")) === "0000 0000 0000 1111",
  );
  await tikla(a, ".lab-taban button:nth-child(2)");
  denetle(E("DEC: AX 15"), (await yazmac(a, "ax")) === "15");
  await tikla(a, ".lab-taban button:nth-child(1)");

  adimSure.push(await tekAdim(a)); // mov di
  adimSure.push(await tekAdim(a)); // stosw
  await sekme(a, "bellek");
  await tikla(a, ".lab-bellek .lab-girdi");
  await tumunuSec(a);
  await yaz(a, "0200");
  await tus(a, "Enter");
  const bellek = await bekle(
    a,
    `[...document.querySelectorAll(".lab-b-hex span.lab-degisti")].map(s => s.textContent).join(" ")`,
    4000,
  );
  const b0200 = await d(
    a,
    `[...document.querySelectorAll(".lab-bellek-satir")].find(r => r.querySelector(".lab-b-adr")?.textContent.endsWith(":0200"))?.querySelector(".lab-b-hex")?.textContent.slice(0, 6) ?? null`,
  );
  // STOSW 000Fh yazar: 0200h = 0F (değişti, vurgulu), 0201h = 00 (zaten 00, değişmedi).
  denetle(
    E("bellek: STOSW ile 0200h'de 0F 00, yalnız değişen bayt vurgulu"),
    bellek === "0F" && /^0F\s?00/.test(b0200 ?? ""),
    `${bellek} / ${b0200}`,
  );
  if (on) await ekran(a, sec("06-bellek-tablosu"));

  adimSure.push(await tekAdim(a)); // push ax
  await sekme(a, "yigin");
  const yigin = await bekle(
    a,
    `document.querySelector(".lab-tablo-kutu .lab-not")?.textContent.includes("SP 2 azaldı") && document.querySelector(".lab-tablo tbody tr td:nth-child(2)")?.textContent`,
    4000,
  );
  denetle(
    E("yığın: PUSH sonrası tepe 000Fh, SP 2 azaldı"),
    yigin === "000Fh",
    yigin,
  );
  if (on) await ekran(a, sec("07-yigin"));
  olcum[E("tek_adim_ms_ort")] = Math.round(
    adimSure.reduce((x, y) => x + y, 0) / adimSure.length,
  );

  // Üzerinden geç (CALL): alt yordam yürür, sıradaki 9. satır, BX 6.
  await tekAdim(a, "F10");
  denetle(
    E("F10 CALL'u atlar: sıradaki 9. satır, BX 0006h"),
    (await siradakiSatir(a)) === 9 && (await yazmac(a, "bx")) === "0006h",
  );
  // Geri adım: RET geri alınır, sıradaki 16. satır.
  await tekAdim(a, "F8", { shift: true });
  denetle(
    E("Shift+F8 geri adım: sıradaki 16. satır (RET)"),
    (await siradakiSatir(a)) === 16,
  );
  const bayt = await metin(a, ".lab-makine tbody tr:first-child .lab-bayt");
  denetle(
    E("makine kodu: 2. satır B8 0A 00"),
    (await metin(a, ".lab-makine tbody tr:first-child td")) === "2" &&
      bayt === "B8 0A 00",
    bayt,
  );
  if (on) await ekran(a, sec("08-makine-kodu"));

  // Kesme noktası: sıfırla, oluğa tıkla (12. satır), çalıştır.
  await tus(a, "F5", { ctrl: true, shift: true });
  await bekle(
    a,
    `/^Hazır/.test(document.querySelector(".lab-durum")?.textContent ?? "")`,
    4000,
  );
  await olukTikla(a, editor, 12);
  denetle(
    E("oluk tıklaması kesme noktası koyar (kırmızı nokta + listede)"),
    await bekle(
      a,
      `document.querySelector(".cm-pb-dbg-bp, .pb-dbg-bp") && document.querySelector(".lab-kesme")?.textContent.includes("12. satır")`,
      3000,
    ),
  );
  t = performance.now();
  await tus(a, "F5");
  const kn = await bekle(
    a,
    `/Kesme noktasında \\(12\\. satır\\)/.test(document.querySelector(".lab-durum")?.textContent ?? "")`,
    8000,
  );
  olcum[E("kesme_noktasina_calistir_ms")] = Math.round(performance.now() - t);
  denetle(E("F5 kesme noktasında durur"), kn, await durum(a));
  await sleep(200);
  const ozet = (await metin(a, ".lab-son-komut")) ?? "";
  denetle(
    E("çalıştırma sonrası Son işlem: yürütülen komut sayısı (0 değil)"),
    /^[1-9]\d* komut yürütüldü/.test(ozet),
    ozet,
  );
  await sekme(a, "gecmis");
  const gc = await d(
    a,
    `[...document.querySelectorAll(".lab-tablo tbody tr")].map(r => r.cells[0].textContent + "/" + r.cells[1].textContent).join(",")`,
  );
  denetle(
    E("geçmiş: çalıştırma tek kayıt, yineleme yok"),
    /^12\/Çalışma durdu,0\/Başa alındı/.test(gc ?? ""),
    gc,
  );
  if (on) await ekran(a, sec("09-kesme-noktasinda"));
  await tekAdim(a);
  await sekme(a, "port");
  const port = await bekle(
    a,
    `[...document.querySelectorAll(".lab-tablo tbody tr")].map(r => [...r.cells].slice(1,4).map(c => c.textContent).join("|")).join(";")`,
    4000,
  );
  denetle(
    E("sanal port: OUT 60h 41h"),
    /OUT \(çıkış\)\|0060h\|41h/.test(port ?? ""),
    port,
  );
  if (on) await ekran(a, sec("11-sanal-portlar"));
  await tus(a, "F5");
  denetle(
    E("Devam: HLT ile İşlemci durdu"),
    await bekle(
      a,
      `/İşlemci durdu/.test(document.querySelector(".lab-durum")?.textContent ?? "")`,
      5000,
    ),
    await durum(a),
  );

  // Kaynak değişince eski kod çalıştırılmaz.
  await editoreOdaklan(a);
  await tus(a, "End");
  await yaz(a, " ");
  const eskimis = await bekle(
    a,
    `!!document.querySelector(".lab-eskimis")`,
    3000,
  );
  await tus(a, "F5", { ctrl: true, shift: true });
  await tus(a, "F5");
  await sleep(300);
  const baslik = await d(
    a,
    `document.querySelector('[data-islem="adim"]').title`,
  );
  const ca = await dugmeEtkin(a, "calistir");
  const ad = await dugmeEtkin(a, "adim");
  denetle(
    E("kaynak değişince uyarı ve çalıştırma engeli"),
    eskimis && !ca && !ad && /derleyin/.test(baslik ?? ""),
    `eskimis=${!!eskimis} calistir=${ca} adim=${ad} ${baslik} | ${await durum(a)}`,
  );

  // Derleme hatası.
  await editorMetni(a, "org 100h\nmov ax,\nhlt");
  await tus(a, "F7");
  const dh = await bekle(
    a,
    `/Derleme hatası/.test(document.querySelector(".lab-durum")?.textContent ?? "") && !!document.querySelector(".lab-sorun.lab-hata")`,
    15000,
  );
  const sorun = (await metin(a, ".lab-sorun.lab-hata")) ?? "";
  const ozgun = await metin(a, ".lab-sorun.lab-hata .lab-sorun-ozgun");
  denetle(
    E("derleme hatası: Sorunlar sekmesi, 2. satır, Türkçe ileti + özgün tanı"),
    !!dh && sorun.includes("2. satır") && !!ozgun,
    `dh=${!!dh} durum=${await durum(a)} özgün=${ozgun}`,
  );
  denetle(
    E("hata satırı editörde işaretli"),
    await d(
      a,
      `!!document.querySelector(".cm-lintRange-error, .squiggly-error")`,
    ),
  );
  denetle(
    E("satırlar silinince belge dışındaki kesme noktası kalkar"),
    (await d(a, `document.querySelectorAll(".lab-kesme").length`)) === 0,
  );
  if (on) await ekran(a, sec("10-derleme-hatasi"));
  // Hatalı satıra tıkla: imleç o satıra gider.
  await tikla(a, ".lab-sorun.lab-hata");

  // Uyarılı derleme.
  await editorMetni(a, "org 100h\nhlt\ndb 300");
  await tus(a, "F7");
  const uy = await bekle(
    a,
    `/^Hazır/.test(document.querySelector(".lab-durum")?.textContent ?? "") && document.querySelector(".lab-sorun.lab-uyari")?.textContent`,
    15000,
  );
  denetle(
    E("uyarılı derleme: Hazır ve 3. satır uyarısı"),
    /3\. satır/.test(uy ?? ""),
    uy,
  );

  // Sonsuz döngüden çıkış.
  await editorMetni(a, "org 100h\nd:\njmp d");
  await tus(a, "F7");
  await bekle(
    a,
    `/^Hazır$/.test(document.querySelector(".lab-durum")?.textContent ?? "")`,
    15000,
  );
  await d(
    a,
    `(window.__olay = 0, window.__TAURI_INTERNALS__.invoke('plugin:event|listen', { event: 'pb-lab-olay', target: { kind: 'Any' }, handler: window.__TAURI_INTERNALS__.transformCallback(() => window.__olay++) }))`,
  );
  await tus(a, "F5");
  await bekle(
    a,
    `/Çalışıyor/.test(document.querySelector(".lab-durum")?.textContent ?? "")`,
    3000,
  );
  await d(a, `(window.__olay = 0, true)`);
  await sleep(1000);
  const hz = await d(a, "window.__olay");
  olcum[E("calisirken_olay_hz")] = hz;
  denetle(E("çalışırken olay hızı ≤ 11 Hz"), hz > 0 && hz <= 11, hz);
  t = performance.now();
  await tus(a, "F6");
  const dur = await bekle(
    a,
    `/Duraklatıldı/.test(document.querySelector(".lab-durum")?.textContent ?? "")`,
    3000,
  );
  olcum[E("sonsuz_dongu_duraklat_ms")] = Math.round(performance.now() - t);
  denetle(E("sonsuz döngü F6 ile duraklar"), dur, await durum(a));
  await tus(a, "F5");
  await bekle(
    a,
    `/Çalışıyor/.test(document.querySelector(".lab-durum")?.textContent ?? "")`,
    3000,
  );
  t = performance.now();
  await tus(a, "F5", { shift: true });
  const durdu = await bekle(
    a,
    `/^Hazır/.test(document.querySelector(".lab-durum")?.textContent ?? "")`,
    3000,
  );
  olcum[E("sonsuz_dongu_durdur_ms")] = Math.round(performance.now() - t);
  denetle(E("Shift+F5 durdurur ve programı başa alır"), durdu, await durum(a));

  // Hazır örnek: salt okunur açılır, derlenir, çalışır; kullanıcı dosyası değişmez.
  await tiklaMetin(a, ".lab-oge", "LOOP");
  await bekle(
    a,
    `document.querySelector(".pb-editor-tab")?.textContent.includes("LOOP (örnek)")`,
    3000,
  );
  await tus(a, "F7");
  await bekle(
    a,
    `/^Hazır$/.test(document.querySelector(".lab-durum")?.textContent ?? "")`,
    15000,
  );
  await tus(a, "F5");
  await bekle(
    a,
    `/İşlemci durdu/.test(document.querySelector(".lab-durum")?.textContent ?? "")`,
    5000,
  );
  denetle(
    E("LOOP örneği: AX 0037h (55)"),
    (await yazmac(a, "ax")) === "0037h",
    await yazmac(a, "ax"),
  );
  denetle(
    E("örnek salt okunur ve 'Kopyala ve düzenle' sunulur"),
    await d(
      a,
      `[...document.querySelectorAll(".lab-editor-bilgi button")].some(b => b.textContent.includes("Kopyala"))`,
    ),
  );

  // Panel boyutlandırma, gizleme ve varsayılan düzen.
  const g0 = await d(
    a,
    `document.getElementById("lab-sag").getBoundingClientRect().width`,
  );
  const s = await merkez(a, '[aria-controls="lab-sag"][role="separator"]');
  if (s) {
    await a.gonder("Input.dispatchMouseEvent", {
      type: "mousePressed",
      x: s.x,
      y: s.y,
      button: "left",
      clickCount: 1,
    });
    await a.gonder("Input.dispatchMouseEvent", {
      type: "mouseMoved",
      x: s.x - 60,
      y: s.y,
      button: "left",
    });
    await a.gonder("Input.dispatchMouseEvent", {
      type: "mouseReleased",
      x: s.x - 60,
      y: s.y,
      button: "left",
      clickCount: 1,
    });
  }
  await sleep(200);
  const g1 = await d(
    a,
    `document.getElementById("lab-sag").getBoundingClientRect().width`,
  );
  denetle(E("sağ panel sürüklenerek genişler"), g1 > g0 + 30, `${g0} → ${g1}`);
  await tikla(a, '[aria-label="Alt panel gizle"]');
  const gizli = await d(a, `!document.getElementById("lab-alt")`);
  await tikla(a, '[aria-label="Alt panel göster"]');
  denetle(
    E("alt panel gizlenir ve yeniden açılır"),
    gizli && (await d(a, `!!document.getElementById("lab-alt")`)),
  );
  return { g1 };
}

async function main() {
  // ---------------- 1. açılış: profil, CodeMirror senaryosu
  let a = await baslat();
  const p = (await a.inv("profile_create", { name: "Lab Arayüz", avatar: 3 }))
    .ok;
  denetle("sınama profili oluşturuldu", !!p?.id);
  await d(a, "(location.reload(), true)").catch(() => {});
  await sleep(1500);
  denetle("profil açıldı", await profilAc(a, "Lab Arayüz"));
  await boyutla(a, 1920, 1080);
  const t0 = performance.now();
  const acildi = await labAc(a);
  olcum.lab_acilis_ms = Math.round(performance.now() - t0);
  denetle("[codemirror] laboratuvar açıldı", acildi);
  const { g1 } = await senaryo(a, "codemirror", true);

  // Düzen ölçümleri ve dar ekran.
  for (const [w, h, ad] of [
    [1920, 1080, "13-1920x1080"],
    [2560, 1600, "14-2560x1600"],
    [1366, 768, "12-dar-ekran-1366x768"],
  ]) {
    await boyutla(a, w, h);
    const tasma = await d(
      a,
      `document.documentElement.scrollWidth <= innerWidth + 1 && document.documentElement.scrollHeight <= innerHeight + 1`,
    );
    const edGen = await d(
      a,
      `document.querySelector(".pb-editor-host").getBoundingClientRect().width`,
    );
    denetle(
      `${w}×${h}: taşma yok, editör ≥ 300 px`,
      tasma && edGen >= 300,
      `editör ${Math.round(edGen)} px`,
    );
    await ekran(a, ad);
  }
  await boyutla(a, 1920, 1080);
  olcum.js_heap_mib = await d(
    a,
    `Math.round(performance.memory.usedJSHeapSize / 1048576 * 10) / 10`,
  );
  olcum.dom_dugum = await d(a, `document.getElementsByTagName("*").length`);

  // Profil değişimi: laboratuvar kapanır, profil ekranına dönülür, yeniden girilir.
  await tikla(a, ".pb-profile-button");
  await tiklaMetin(a, '[role^="menuitem"]', "Profil değiştir");
  const cikti = await bekle(
    a,
    `!!document.querySelector(".pb-profile-card")`,
    8000,
  );
  denetle(
    "profil değiştir: profil ekranına dönüldü",
    cikti,
    await d(a, `document.body.innerText.slice(0, 200)`),
  );
  await profilAc(a, "Lab Arayüz");
  await labAc(a);
  denetle(
    "yeniden girişte dosya listede",
    await bekle(
      a,
      `[...document.querySelectorAll(".lab-oge")].some(b => b.textContent.includes("deneme-codemirror.asm"))`,
      5000,
    ),
  );

  // ---------------- 2. Monaco: aynı belge sistemi, ayrı belge
  await d(
    a,
    `(sessionStorage.setItem("praxbyte.gorunum", JSON.stringify({ screen: "lab", editor: "monaco" })), location.replace("/monaco.html"), true)`,
  ).catch(() => {});
  await sleep(2500);
  const mon = await bekle(
    a,
    `document.documentElement.dataset.belge === "monaco" && document.querySelector(".pb-editor-host .monaco-editor") && /Derlenmedi|Hazır/.test(document.querySelector(".lab-durum")?.textContent ?? "")`,
    30000,
  );
  denetle("[monaco] laboratuvar Monaco ile açıldı", mon);
  await boyutla(a, 1920, 1080);
  if (mon) await senaryo(a, "monaco", true);
  await boyutSifirla(a);

  // ---------------- 3. kapat ve yeniden aç: dosyalar ve panel düzeni korunur
  const kap = await cdpCikis(a);
  denetle("uygulama kapandı", kap !== null, kap);
  a = await baslat();
  await profilAc(a, "Lab Arayüz");
  await boyutla(a, 1920, 1080);
  await labAc(a);
  denetle(
    "yeniden açılışta iki çalışma dosyası duruyor",
    await bekle(
      a,
      `["deneme-codemirror.asm", "deneme-monaco.asm"].every(n => [...document.querySelectorAll(".lab-oge")].some(b => b.textContent.includes(n)))`,
      8000,
    ),
  );
  const g2 = await d(
    a,
    `document.getElementById("lab-sag")?.getBoundingClientRect().width`,
  );
  denetle(
    "panel genişliği profilde korundu",
    Math.abs(g2 - g1) < 70,
    `${g1} / ${g2}`,
  );
  await tikla(a, '[aria-label="Varsayılan düzene dön"]');
  const g3 = await d(
    a,
    `document.getElementById("lab-sag")?.getBoundingClientRect().width`,
  );
  denetle("Varsayılan düzene dön", Math.abs(g3 - 340) < 2, g3);
  await cdpCikis(a);

  // ---------------- 4. NASM yok: açık ileti, editör ve diğer bölümler çalışır
  const kopya = join(WORK, "nasmsiz");
  mkdirSync(kopya, { recursive: true });
  copyFileSync(EXE, join(kopya, "praxbyte.exe"));
  a = await baslat(join(kopya, "praxbyte.exe"));
  await profilAc(a, "Lab Arayüz");
  await labAc(a);
  await tus(a, "F7");
  const nasm = await bekle(
    a,
    `[...document.querySelectorAll(".lab-hata-metin")].map(e => e.textContent).find(t => /NASM/.test(t)) ?? null`,
    10000,
  );
  denetle("NASM yok: derlemede açık Türkçe ileti", !!nasm, nasm);
  denetle(
    "NASM yok: editör ve dosyalar açık kalır",
    await d(
      a,
      `!!document.querySelector(".pb-editor-host .cm-content, .pb-editor-host .monaco-editor") && document.querySelectorAll(".lab-oge").length > 9`,
    ),
  );
  await tikla(a, '[aria-label="Ana sayfa"]');
  denetle(
    "NASM yok: ana sayfa çalışır",
    await bekle(a, `!!document.querySelector(".pb-home")`, 8000),
  );
  await cdpCikis(a);

  writeFileSync(
    join(EKRAN, "sonuc.json"),
    JSON.stringify({ sonuc, olcum }, null, 2),
  );
  console.log(JSON.stringify(olcum, null, 2));
  console.log(`\n${sonuc.length - hataSayisi}/${sonuc.length} denetim geçti`);
  process.exit(hataSayisi ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  writeFileSync(
    join(EKRAN, "sonuc.json"),
    JSON.stringify({ sonuc, olcum, hata: String(e) }, null, 2),
  );
  process.exit(1);
});
