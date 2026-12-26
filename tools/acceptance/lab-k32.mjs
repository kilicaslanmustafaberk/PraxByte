// K32 laboratuvar çevrimi: ana ekran → laboratuvar → derle → yürüt (geçmiş dolar) →
// laboratuvardan çık → ana ekran. Her editör için ayrı uygulama oturumunda 5 çevrim.
// Dönüşten 1. ve 10. saniyede, son çevrimde ayrıca 30., 60. ve 120. saniyede ölçülür.
// Ölçüm tools/performance/Snapshot-PraxByte.ps1 ile (Measure-PraxByte.ps1 ile aynı hesap).
// Kullanım: node tools/acceptance/lab-k32.mjs <praxbyte.exe> <çalışma klasörü> <sonuç.json>
import { spawn } from "node:child_process";
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { cdpBaslat, cdpCikis, sleep } from "./lab-cdp.mjs";

const [exeArg, workArg, ciktiArg, editorArg] = process.argv.slice(2);
if (!exeArg || !workArg || !ciktiArg) {
  console.error(
    "Kullanım: node lab-k32.mjs <praxbyte.exe> <çalışma klasörü> <sonuç.json>",
  );
  process.exit(2);
}
const EXE = resolve(exeArg);
const WORK = resolve(workArg);
const KOK = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");

// Yaklaşık 131 000 adım: 100 000 adımlık geri alma geçmişi dolar, sonra HLT.
const PROGRAM = `org 100h
mov bx, 2
dis:
mov cx, 0
ic:
loop ic
dec bx
jnz dis
hlt`;

function artiklar(temp) {
  const t = readdirSync(temp).filter((a) => a.startsWith("praxbyte-kum-"));
  let p = 0;
  try {
    p = readdirSync(join(process.env.LOCALAPPDATA, "Packages")).filter((a) =>
      a.startsWith("PraxByte.Kum."),
    ).length;
  } catch {}
  return { gecici: t.length, appContainerProfili: p };
}

function olcer(pid) {
  const ps = spawn(
    "powershell.exe",
    [
      "-NoProfile",
      "-ExecutionPolicy",
      "Bypass",
      "-File",
      join(KOK, "tools", "performance", "Snapshot-PraxByte.ps1"),
      "-RootPid",
      String(pid),
      "-Serve",
    ],
    { windowsHide: true, stdio: ["pipe", "pipe", "inherit"] },
  );
  let tampon = "";
  const bekleyen = [];
  ps.stdout.setEncoding("utf8");
  ps.stdout.on("data", (v) => {
    tampon += v;
    let i = tampon.indexOf("\n");
    while (i >= 0) {
      const satir = tampon.slice(0, i).trim();
      tampon = tampon.slice(i + 1);
      if (satir) bekleyen.shift()?.(satir);
      i = tampon.indexOf("\n");
    }
  });
  const sor = () =>
    new Promise((r) => {
      bekleyen.push(r);
      ps.stdin.write("\n");
    });
  const hazir = new Promise((r) => bekleyen.push(r));
  return {
    hazir,
    al: async () => JSON.parse(await sor()),
    kapat: () => ps.stdin.end(),
  };
}

async function editorOturumu(editor) {
  const kok = join(WORK, editor);
  mkdirSync(kok);
  const temp = join(kok, "temp");
  mkdirSync(temp, { recursive: true });
  const a = await cdpBaslat(EXE, {
    env: {
      ...process.env,
      PRAXBYTE_AYAR_KLASORU: join(kok, "ayarlar"),
      PRAXBYTE_VERI_KLASORU: join(kok, "veri"),
      TEMP: temp,
      TMP: temp,
    },
    udf: join(kok, "udf"),
  });
  const d = async (x) => (await a.deger(x)).ok;
  const bekle = async (x, ms = 20000) => {
    const t = Date.now();
    while (Date.now() - t < ms) {
      const v = await d(x).catch(() => null);
      if (v) return v;
      await sleep(100);
    }
    throw new Error(`zaman aşımı: ${x}`);
  };
  const tikla = (sel) =>
    d(`(document.querySelector(${JSON.stringify(sel)}).click(), true)`);
  const durum = `document.querySelector(".lab-durum")?.textContent ?? ""`;

  await a.inv("profile_create", { name: "K32", avatar: 2 });
  await d("(location.reload(), true)").catch(() => {});
  await sleep(1500);
  await bekle(`!!document.querySelector(".pb-profile-card")`);
  await tikla('.pb-profile-card[aria-label^="K32"]');
  await bekle(
    `!!document.querySelector('.pb-home [data-lab="asm"]')`,
  );
  if (editor === "monaco") {
    await d(
      `(sessionStorage.setItem("praxbyte.gorunum", JSON.stringify({ screen: "lab", editor: "monaco" })), location.replace("/monaco.html"), true)`,
    ).catch(() => {});
    await sleep(2500);
    await bekle(
      `document.documentElement.dataset.belge === "monaco" && !!document.querySelector(".lab-durum")`,
    );
    await tikla('[aria-label="Ana sayfa"]');
    await bekle(`!!document.querySelector(".pb-home")`);
  }
  const o = olcer(a.pid);
  await o.hazir;
  const kayit = { editor, olcumler: {}, acilisMs: [], calismaMs: [] };
  await sleep(5000);
  kayit.olcumler.ana = await o.al();
  let dosya = false;
  for (let r = 1; r <= 5; r++) {
    let t = Date.now();
    await tikla('.pb-home [data-lab="asm"]');
    await bekle(
      `!!document.querySelector(".pb-editor-host .cm-content, .pb-editor-host .monaco-editor") && /Derlenmedi|Hazır/.test(${durum})`,
    );
    if (await d(`!!document.querySelector(".pb-guide")`)) await tikla('.pb-guide [aria-label="Kapat"]');
    kayit.acilisMs.push(Date.now() - t);
    if (!dosya) {
      // İlk çevrimde çalışma dosyası oluşturulur ve programla doldurulur.
      await tikla('[aria-label="Yeni dosya"]');
      await bekle(`!!document.getElementById("lab-ad-girdi")`);
      await d(
        `(() => { const g = document.getElementById("lab-ad-girdi"); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(g, "k32"); g.dispatchEvent(new Event("input", { bubbles: true })); g.form.requestSubmit(); return true; })()`,
      );
      await bekle(
        `document.querySelector(".lab-oge[aria-current='true']")?.textContent.includes("k32.asm")`,
      );
      await d(
        `(document.querySelector(".pb-editor-host .cm-content, .pb-editor-host .monaco-editor textarea").focus(), true)`,
      );
      await a.gonder("Input.dispatchKeyEvent", {
        type: "rawKeyDown",
        key: "a",
        code: "KeyA",
        windowsVirtualKeyCode: 65,
        modifiers: 2,
      });
      await a.gonder("Input.dispatchKeyEvent", {
        type: "keyUp",
        key: "a",
        code: "KeyA",
        windowsVirtualKeyCode: 65,
        modifiers: 2,
      });
      await a.gonder("Input.insertText", { text: PROGRAM });
      await sleep(1500);
      dosya = true;
    } else {
      await bekle(
        `document.querySelector(".lab-oge[aria-current='true']")?.textContent.includes("k32.asm")`,
      );
    }
    await tikla('[data-islem="derle"]');
    await bekle(`/^Hazır/.test(${durum})`);
    t = Date.now();
    await tikla('[data-islem="calistir"]');
    // "Hazır" yazısı derleme isteği kapanmadan görünebilir; o anda gelen çalıştırma isteği işlenmez.
    for (let i = 0; i < 20; i++) {
      await sleep(300);
      if (!/^Hazır/.test(await d(durum))) break;
      t = Date.now();
      await tikla('[data-islem="calistir"]');
    }
    await bekle(`!/Çalışıyor/.test(${durum})`, 60000);
    const son = await d(durum);
    if (!/İşlemci durdu/.test(son))
      throw new Error(
        `beklenmeyen durum: ${son} | ${await d(`document.querySelector(".pb-editor-host")?.innerText.slice(0, 200)`)}`,
      );
    kayit.calismaMs.push(Date.now() - t);
    if (r === 1) kayit.olcumler.lab_dolu_gecmis = await o.al();
    await tikla('[aria-label="Ana sayfa"]');
    const donus = Date.now();
    await bekle(`!!document.querySelector(".pb-home")`);
    for (const sn of r === 5 ? [1, 10, 30, 60, 120] : [1, 10]) {
      await sleep(Math.max(0, donus + sn * 1000 - Date.now()));
      kayit.olcumler[`donus_${r}_${sn}`] = await o.al();
    }
  }
  kayit.artiklar = artiklar(temp);
  o.kapat();
  kayit.kapanis = await cdpCikis(a);
  await sleep(1500);
  kayit.artiklarCikista = artiklar(temp);
  return kayit;
}

if (editorArg && !["codemirror", "monaco"].includes(editorArg))
  throw Error("Bilinmeyen editör");
mkdirSync(WORK);
const sonuc = {};
for (const ed of editorArg ? [editorArg] : ["codemirror", "monaco"]) {
  sonuc[ed] = await editorOturumu(ed);
  const s = sonuc[ed].olcumler;
  console.log(
    ed,
    Object.entries(s)
      .map(([k, v]) => `${k}:${v.orantili_mib}/${v.ozel_calisma_kumesi_mib}`)
      .join(" "),
  );
}
writeFileSync(ciktiArg, JSON.stringify(sonuc, null, 2), { flag: "wx" });
