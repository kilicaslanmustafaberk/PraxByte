// 0.6C.14G.1 NASM dağıtımı ve taşınabilirlik kabulü. Release çıktısını (praxbyte.exe ve yanındaki
// nasm\ klasörü) geliştirme klasörünün dışındaki geçici klasörlere kopyalar. Her kopyada gerçek
// Tauri komut zinciriyle (lab-cdp.mjs) derleme ve işlemci yürütmesi yapar.
//
// Kullanım:
//   node tools/acceptance/lab-tasinabilirlik.mjs <release klasörü> <geçici çalışma klasörü>
// Çalışma klasörü geliştirme klasörünün dışında olmalıdır (ör. %TEMP% altında). Uygulama geliştirme
// ortamı değişkenleri olmadan, yalnız Windows'un temel değişkenleriyle başlatılır. Yapay profiller,
// ayarlar, WebView2 verisi ve TEMP çalışma klasöründe oluşur; gerçek kullanıcı verisine dokunulmaz.
// Sonuç <çalışma klasörü>/tasinabilirlik.json.
import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { cdpBaslat, cdpCikis, sleep } from "./lab-cdp.mjs";

const [relArg, workArg] = process.argv.slice(2);
if (!relArg || !workArg) {
  console.error(
    "Kullanım: node lab-tasinabilirlik.mjs <release klasörü> <geçici çalışma klasörü>",
  );
  process.exit(2);
}
const REL = resolve(relArg);
const WORK = resolve(workArg);
const PROJE = resolve(import.meta.dirname, "../..");
if (WORK.toLowerCase().startsWith(PROJE.toLowerCase())) {
  console.error("Çalışma klasörü geliştirme klasörünün dışında olmalı.");
  process.exit(2);
}
rmSync(WORK, { recursive: true, force: true });
mkdirSync(WORK, { recursive: true });
const TEMP = join(WORK, "temp");
mkdirSync(TEMP);

const sonuc = {};
const log = (k, v) => {
  sonuc[k] = v;
  console.log(`${k} = ${JSON.stringify(v)}`);
};
const basarisiz = [];
const bekle = (kosul, ad) => {
  if (!kosul) basarisiz.push(ad);
  console.log(`${kosul ? "GEÇTİ" : "KALDI"}: ${ad}`);
  return kosul;
};
const ps = (komut) =>
  execFileSync("powershell", ["-NoProfile", "-Command", komut], { windowsHide: true,
    encoding: "utf8",
  }).trim();

// Geliştirme ortamı değişkenleri olmadan: yalnız Windows'un temel değişkenleri. PATH yalnız sistem
// klasörlerini içerir (Rust, Node, Git ve NASM yok).
const sys = process.env.SystemRoot;
const TEMEL = {
  SystemRoot: sys,
  windir: sys,
  SystemDrive: process.env.SystemDrive,
  USERPROFILE: process.env.USERPROFILE,
  LOCALAPPDATA: process.env.LOCALAPPDATA,
  APPDATA: process.env.APPDATA,
  USERNAME: process.env.USERNAME,
  COMPUTERNAME: process.env.COMPUTERNAME,
  ProgramFiles: process.env.ProgramFiles,
  "ProgramFiles(x86)": process.env["ProgramFiles(x86)"],
  ProgramData: process.env.ProgramData,
  PATH: [join(sys, "System32"), sys, join(sys, "System32", "Wbem")].join(";"),
  PATHEXT: process.env.PATHEXT,
  NUMBER_OF_PROCESSORS: process.env.NUMBER_OF_PROCESSORS,
  PROCESSOR_ARCHITECTURE: process.env.PROCESSOR_ARCHITECTURE,
};
const gelistirmeDegiskeni = Object.keys(TEMEL).filter((k) =>
  /^(CARGO|RUST|NPM|NODE|PRAXBYTE_NASM)/i.test(k),
);

let sayac = 0;
function baslat(exe, { cwd, ek = {} } = {}) {
  sayac += 1;
  return cdpBaslat(exe, {
    env: {
      ...TEMEL,
      PRAXBYTE_AYAR_KLASORU: join(WORK, "ayarlar"),
      PRAXBYTE_VERI_KLASORU: join(WORK, "veri"),
      TEMP,
      TMP: TEMP,
      ...ek,
    },
    cwd: cwd ?? WORK,
    udf: join(WORK, `udf${sayac}`),
  });
}

/// Release çıktısından yalnız dağıtılan dosyaları (EXE ve nasm\) yeni klasöre kopyalar.
function kur(klasor) {
  mkdirSync(klasor, { recursive: true });
  copyFileSync(join(REL, "praxbyte.exe"), join(klasor, "praxbyte.exe"));
  cpSync(join(REL, "nasm"), join(klasor, "nasm"), { recursive: true });
  return join(klasor, "praxbyte.exe");
}

const PROGRAM = [
  "org 100h",
  "    mov ax, 1234h",
  "    mov bx, 0",
  "    call alt",
  "    mov cx, 3",
  "topla:",
  "    add bx, cx",
  "    loop topla",
  "    hlt",
  "alt:",
  "    inc bx",
  "    ret",
  "",
].join("\n");

let profil = null;
/// Profil açar, laboratuvarda derler ve HLT'ye kadar çalıştırır. Derleme yanıtını döner.
async function derleCalistir(a, ad) {
  if (!profil)
    profil = (
      await a.inv("profile_create", {
        name: "Taşınabilirlik Sınaması",
        avatar: 1,
      })
    ).ok;
  const s = (await a.inv("profile_open", { id: profil.id })).ok.session;
  const o = (await a.inv("lab_open", { session: s })).ok;
  const k = (komut) =>
    a.inv("lab_command", { session: s, oturum: o.oturum, komut });
  const d = await k({ tur: "assemble", kaynak: PROGRAM, surum: 1 });
  if (d.ok?.asama === "hazir") {
    await k({ tur: "run" });
    let r = null;
    for (let i = 0; i < 50; i++) {
      r = await k({ tur: "registers" });
      if (r.ok?.asama === "bitti") break;
      await sleep(50);
    }
    const y = r.ok?.veri?.yazmaclar;
    bekle(
      r.ok?.asama === "bitti" && y?.ax === 0x1234 && y?.bx === 7 && y?.cx === 0,
      `${ad}: derleme ve işlemci yürütmesi (AX=1234h, BX=7)`,
    );
  }
  const not = await a.inv("note_list", {
    session: s,
    trash: false,
    query: null,
  });
  await a.inv("lab_close", { oturum: o.oturum });
  return { d, notlarCalisir: not.ok !== undefined };
}

/// Süreç ağacındaki (praxbyte ve WebView2 alt süreçleri) yerel olmayan TCP bağlantıları.
function disBaglantilar(pid) {
  return Number(
    ps(`$ids=@(${pid}); $t=Get-CimInstance Win32_Process | Select-Object ProcessId,ParentProcessId;
      do { $n=@($t | Where-Object { $ids -contains $_.ParentProcessId -and $ids -notcontains $_.ProcessId } | ForEach-Object ProcessId); $ids+=$n } while ($n.Count);
      @(Get-NetTCPConnection -ErrorAction SilentlyContinue | Where-Object { $ids -contains $_.OwningProcess -and $_.RemoteAddress -notmatch '^(127\\.|::1|0\\.0\\.0\\.0|::$)' -and $_.State -ne 'Listen' }).Count`),
  );
}

function artiklar() {
  const t = readdirSync(TEMP).filter((a) =>
    a.startsWith("praxbyte-kum-"),
  ).length;
  let p = 0;
  try {
    p = readdirSync(join(process.env.LOCALAPPDATA, "Packages")).filter((a) =>
      a.startsWith("PraxByte.Kum."),
    ).length;
  } catch {}
  return {
    temp: t,
    appContainerProfili: p,
    nasm: Number(
      ps("@(Get-Process -Name nasm -ErrorAction SilentlyContinue).Count"),
    ),
  };
}

const boyut = (yol) =>
  statSync(yol).isDirectory()
    ? readdirSync(yol).reduce((t, a) => t + boyut(join(yol, a)), 0)
    : statSync(yol).size;

async function main() {
  log("ortamda_gelistirme_degiskeni", gelistirmeDegiskeni);
  bekle(
    !existsSync(join(REL, "nasm", "nasm.exe")) === false,
    "release çıktısında nasm\\nasm.exe var",
  );
  const dagitim = {
    exe: statSync(join(REL, "praxbyte.exe")).size,
    nasmKlasoru: boyut(join(REL, "nasm")),
    nasmDosyalari: readdirSync(join(REL, "nasm")),
  };
  log("dagitim_boyutu", dagitim);
  bekle(
    ["BENIOKU.txt", "LICENSE.txt", "nasm.exe"].every((d) =>
      dagitim.nasmDosyalari.includes(d),
    ),
    "lisans ve bildirim dosyaları dağıtımda",
  );

  // ---- 1. Boşluk ve Türkçe karakter içeren klasörler; farklı çalışma klasörü; temel ortam.
  for (const [ad, klasor] of [
    ["boşluklu klasör", join(WORK, "Program Klasörü Boşluklu", "PraxByte")],
    [
      "Türkçe karakterli klasör",
      join(WORK, "Uygulamalar_ŞğÜöÇıİ", "PraxByte Çalışma"),
    ],
  ]) {
    const exe = kur(klasor);
    const cwd = join(WORK, `baska-cwd-${sayac}`);
    mkdirSync(cwd, { recursive: true });
    const a = await baslat(exe, { cwd });
    const { d } = await derleCalistir(a, ad);
    log(`1_${ad}`, { asama: d.ok?.asama ?? d.hata, hazirMs: a.hazirMs });
    bekle(
      d.ok?.asama === "hazir",
      `${ad}: uygulama klasöründeki NASM ile derler (çalışma klasörü farklı)`,
    );
    log(`1_${ad}_dis_baglanti`, disBaglantilar(a.pid));
    await cdpCikis(a);
  }

  // ---- 2. PATH ve çalışma klasöründeki NASM kullanılmaz; PRAXBYTE_NASM release'te okunmaz.
  {
    const klasor = join(WORK, "nasm-eksik", "PraxByte");
    const exe = kur(klasor);
    rmSync(join(klasor, "nasm", "nasm.exe"));
    // Geçerli NASM (doğru özet) PATH'e, çalışma klasörüne ve PRAXBYTE_NASM'e konur.
    const yem = join(WORK, "yem-nasm");
    mkdirSync(yem);
    copyFileSync(join(REL, "nasm", "nasm.exe"), join(yem, "nasm.exe"));
    const a = await baslat(exe, {
      cwd: yem,
      ek: {
        PATH: `${yem};${TEMEL.PATH}`,
        PRAXBYTE_NASM: join(yem, "nasm.exe"),
      },
    });
    const { d, notlarCalisir } = await derleCalistir(a, "eksik NASM");
    log("2_eksik_nasm", d.hata);
    bekle(
      d.hata?.tur === "nasmYok",
      "eksik NASM: PATH, çalışma klasörü ve PRAXBYTE_NASM'deki NASM kullanılmaz, nasmYok",
    );
    bekle(
      !JSON.stringify(d.hata ?? {}).includes(":\\\\"),
      "eksik NASM: hata iletisi ve ayrıntıda yerel yol yok",
    );
    bekle(notlarCalisir, "eksik NASM: diğer modüller çalışır");
    await cdpCikis(a);
    // nasm\ klasörü tamamen yok.
    rmSync(join(klasor, "nasm"), { recursive: true });
    const b = await baslat(exe);
    const r = await derleCalistir(b, "nasm klasörü yok");
    bekle(
      r.d.hata?.tur === "nasmYok" && r.notlarCalisir,
      "nasm klasörü yok: nasmYok, diğer modüller çalışır",
    );
    await cdpCikis(b);
  }

  // ---- 3. Bozuk NASM ve yanlış NASM (farklı ikili; sürüm dizgesi değiştirilmiş kopya).
  const nasmVeri = readFileSync(join(REL, "nasm", "nasm.exe"));
  const surumDegisik = (() => {
    const b = Buffer.from(nasmVeri);
    const i = b.indexOf("3.02");
    if (i >= 0) b.write("3.01", i);
    return { b, bulundu: i >= 0 };
  })();
  log("3_surum_dizgesi_bulundu", surumDegisik.bulundu);
  const ndisasm = join(
    PROJE,
    "crates/lab8086/ext/nasm/acik/nasm-3.02/ndisasm.exe",
  );
  for (const [ad, veri] of [
    [
      "bozuk NASM (bir bayt)",
      (() => {
        const b = Buffer.from(nasmVeri);
        b[b.length - 100] ^= 1;
        return b;
      })(),
    ],
    ["yanlış sürüm dizgesi", surumDegisik.b],
    [
      "farklı ikili (ndisasm.exe)",
      existsSync(ndisasm) ? readFileSync(ndisasm) : Buffer.from("MZ"),
    ],
  ]) {
    const klasor = join(WORK, `degisik-${sayac}`, "PraxByte");
    const exe = kur(klasor);
    writeFileSync(join(klasor, "nasm", "nasm.exe"), veri);
    const a = await baslat(exe);
    const { d, notlarCalisir } = await derleCalistir(a, ad);
    log(`3_${ad}`, d.hata?.tur);
    bekle(
      d.hata?.tur === "nasmYok" && notlarCalisir,
      `${ad}: çalıştırılmaz (nasmYok), diğer modüller çalışır`,
    );
    await cdpCikis(a);
  }
  bekle(
    artiklar().nasm === 0,
    "değiştirilmiş NASM hiç başlatılmadı (nasm süreci yok)",
  );

  // ---- 4. Salt okunur uygulama kaynakları: dosyalar salt okunur; klasöre dosya ekleme, yazma,
  // öznitelik değiştirme ve alt öğe silme reddedilir. (DELETE hakkının reddi Windows'ta EXE'nin
  // kendisinin çalıştırılmasını da engellediği için kullanılmaz; silme salt okunur öznitelik ve
  // DC reddiyle engellenir.)
  {
    const klasor = join(WORK, "salt-okunur", "PraxByte");
    const exe = kur(klasor);
    ps(
      `Get-ChildItem -LiteralPath '${klasor}' -Recurse -File | ForEach-Object { $_.IsReadOnly = $true }`,
    );
    ps(
      `icacls '${klasor}' /deny "\${env:USERNAME}:(OI)(CI)(WD,AD,WEA,WA,DC)" | Out-Null`,
    );
    let yazilabilir = true;
    try {
      writeFileSync(join(klasor, "nasm", "deneme.txt"), "x");
    } catch {
      yazilabilir = false;
    }
    let silinebilir = true;
    try {
      rmSync(join(klasor, "nasm", "LICENSE.txt"));
    } catch {
      silinebilir = false;
    }
    bekle(
      !yazilabilir && !silinebilir,
      "salt okunur: uygulama klasörüne yazılamıyor ve dosya silinemiyor (koşul kuruldu)",
    );
    const a = await baslat(exe);
    const { d } = await derleCalistir(a, "salt okunur kaynaklar");
    bekle(d.ok?.asama === "hazir", "salt okunur kaynaklar: derler ve çalışır");
    await cdpCikis(a);
    ps(`icacls '${klasor}' /remove:d "\${env:USERNAME}" /T | Out-Null`);
    ps(
      `Get-ChildItem -LiteralPath '${klasor}' -Recurse -File | ForEach-Object { $_.IsReadOnly = $false }`,
    );
  }

  await sleep(500);
  const son = artiklar();
  log("artiklar", son);
  bekle(
    son.temp === 0 && son.appContainerProfili === 0 && son.nasm === 0,
    "geçici klasör, AppContainer profili ve NASM süreci kalmadı",
  );

  log("basarisiz", basarisiz);
  writeFileSync(
    join(WORK, "tasinabilirlik.json"),
    JSON.stringify(sonuc, null, 2),
  );
  process.exit(basarisiz.length ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(3);
});
