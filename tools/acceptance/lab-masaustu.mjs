// 0.6C.14G gerçek 8086 laboratuvarı masaüstü kabulü: üretim EXE'sini yalıtılmış klasörlerle açar,
// WebView2 uzak hata ayıklama bağlantısı (CDP) üzerinden sayfanın kendi Tauri köprüsünü
// (window.__TAURI_INTERNALS__.invoke) çağırır. Arayüze düğme eklenmez; komutlar gerçek IPC, izin
// ve Rust zincirinden geçer. Yeni paket gerekmez (Node 22+ WebSocket ve fetch).
//
// Kullanım:
//   node tools/acceptance/lab-masaustu.mjs <praxbyte.exe> <çalışma klasörü> [taban praxbyte.exe]
// Yapay profiller, ayarlar, WebView2 verisi ve TEMP çalışma klasöründe oluşur; kullanıcının gerçek
// profillerine dokunulmaz. Sonuç <çalışma klasörü>/lab-kabul.json.
import { execFileSync, spawn } from "node:child_process";
import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const [exeArg, workArg, tabanArg] = process.argv.slice(2);
if (!exeArg || !workArg) {
  console.error("Kullanım: node lab-masaustu.mjs <praxbyte.exe> <çalışma klasörü> [taban exe]");
  process.exit(2);
}
const EXE = resolve(exeArg);
const WORK = resolve(workArg);
rmSync(WORK, { recursive: true, force: true });
mkdirSync(WORK, { recursive: true });
const TEMP = join(WORK, "temp");
mkdirSync(TEMP);
const sonuc = {};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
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

function ps(komut) {
  return execFileSync("powershell", ["-NoProfile", "-Command", komut], { encoding: "utf8" }).trim();
}
function bellek(pid) {
  const [ozel, calisma, is] = ps(
    `$p=Get-Process -Id ${pid}; "$($p.PrivateMemorySize64) $($p.WorkingSet64) $($p.Threads.Count)"`,
  )
    .split(" ")
    .map(Number);
  return { ozelMiB: +(ozel / 1048576).toFixed(1), calismaMiB: +(calisma / 1048576).toFixed(1), is };
}
function nasmSurecleri() {
  return Number(ps(`@(Get-Process -Name nasm -ErrorAction SilentlyContinue).Count`));
}
function kumArtiklari() {
  const t = readdirSync(TEMP).filter((a) => a.startsWith("praxbyte-kum-")).length;
  const pk = join(process.env.LOCALAPPDATA, "Packages");
  let p = 0;
  try {
    p = readdirSync(pk).filter((a) => a.startsWith("PraxByte.Kum.")).length;
  } catch {}
  return { temp: t, appContainerProfili: p };
}

let port = 9333;
async function baslat(exe, ek = {}) {
  port += 1;
  const env = {
    ...process.env,
    WEBVIEW2_USER_DATA_FOLDER: join(WORK, `udf-${port}`),
    WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${port}`,
    PRAXBYTE_AYAR_KLASORU: join(WORK, "ayarlar"),
    PRAXBYTE_VERI_KLASORU: join(WORK, "veri"),
    TEMP,
    TMP: TEMP,
    ...ek,
  };
  const t0 = performance.now();
  const proc = spawn(exe, [], { env, stdio: "ignore" });
  let cikti = null;
  proc.on("exit", (c) => {
    cikti = { kod: c, t: performance.now() };
  });
  let ws = null;
  for (let i = 0; i < 200 && !ws; i++) {
    await sleep(100);
    try {
      const l = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const s = l.find((x) => x.type === "page" && x.webSocketDebuggerUrl);
      if (s) ws = new WebSocket(s.webSocketDebuggerUrl);
    } catch {}
  }
  if (!ws) throw new Error("WebView2 hata ayıklama bağlantısı kurulamadı");
  await new Promise((r, j) => {
    ws.onopen = r;
    ws.onerror = j;
  });
  let id = 0;
  const bekleyen = new Map();
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && bekleyen.has(d.id)) {
      bekleyen.get(d.id)(d);
      bekleyen.delete(d.id);
    }
  };
  const gonder = (method, params) =>
    new Promise((r) => {
      id += 1;
      bekleyen.set(id, r);
      ws.send(JSON.stringify({ id, method, params }));
    });
  const deger = async (ifade) => {
    const d = await gonder("Runtime.evaluate", {
      expression: `(async () => { try { return { ok: await (${ifade}) }; } catch (e) { return { hata: e }; } })()`,
      awaitPromise: true,
      returnByValue: true,
    });
    if (d.exceptionDetails) throw new Error(JSON.stringify(d.exceptionDetails));
    return d.result.result.value;
  };
  for (let i = 0; i < 200; i++) {
    const v = await deger("typeof window.__TAURI_INTERNALS__?.invoke === 'function' && document.readyState");
    if (v.ok === "complete") break;
    await sleep(100);
  }
  const hazirMs = Math.round(performance.now() - t0);
  const inv = (komut, args = {}) =>
    deger(`window.__TAURI_INTERNALS__.invoke(${JSON.stringify(komut)}, ${JSON.stringify(args)})`);
  return {
    proc,
    pid: proc.pid,
    hazirMs,
    deger,
    inv,
    cikti: () => cikti,
    kapat: () => ws.close(),
  };
}

async function olaylariDinle(a) {
  return a.deger(`(window.__lab = [], window.__TAURI_INTERNALS__.invoke('plugin:event|listen', {
    event: 'pb-lab-olay', target: { kind: 'Any' },
    handler: window.__TAURI_INTERNALS__.transformCallback((e) => window.__lab.push({ ...e.payload, t: performance.now() })),
  }))`);
}
const olaylar = (a) => a.deger("window.__lab").then((v) => v.ok);

async function cikis(a) {
  const t = performance.now();
  // Süreç kapanırken yanıt gelmeyebilir; bekleme süreyle sınırlanır (yoksa Node olay döngüsü
  // boşalır ve betik sessizce biter).
  await Promise.race([a.inv("app_exit").catch(() => {}), sleep(3000)]);
  for (let i = 0; i < 100 && !a.cikti(); i++) await sleep(50);
  a.kapat();
  return a.cikti() ? Math.round(a.cikti().t - t) : null;
}

async function ortanca(a, n = 5) {
  const v = [];
  for (let i = 0; i < n; i++) {
    v.push(bellek(a.pid));
    await sleep(1000);
  }
  v.sort((x, y) => x.ozelMiB - y.ozelMiB);
  return v[Math.floor(n / 2)];
}

const PROGRAM = [
  "org 100h",
  "    mov ax, 1234h",
  "    mov bx, 0",
  "    call alt",
  "    mov cx, 2",
  "dongu:",
  "    dec cx",
  "    jnz dongu",
  "    mov dx, 60h",
  "    out dx, al",
  "    in al, dx",
  "    hlt",
  "alt:",
  "    inc bx",
  "    ret",
  "",
].join("\n");
const SONSUZ = "org 100h\nx:  inc ax\n    jmp x\n";
const GECMIS = "org 100h\n    mov cx, 60000\nd:  dec cx\n    jnz d\n    hlt\n";
const BUYUK = `org 100h\n${Array.from({ length: 4000 }, (_, i) => `    mov ax, ${i}`).join("\n")}\n    hlt\n`;

async function main() {
  // ---- 1. Ana ekran (laboratuvar hiç açılmadan): taban ve yeni EXE.
  if (tabanArg) {
    const t = await baslat(resolve(tabanArg));
    await sleep(8000);
    log("1_taban_ana_ekran", { ...(await ortanca(t)), hazirMs: t.hazirMs });
    await cikis(t);
  }
  let a = await baslat(EXE);
  await sleep(8000);
  log("1_yeni_ana_ekran", { ...(await ortanca(a)), hazirMs: a.hazirMs });

  // ---- Profil A (yapay).
  const pa = (await a.inv("profile_create", { name: "Lab Sınama A", avatar: 1 })).ok;
  const oa = (await a.inv("profile_open", { id: pa.id })).ok;
  const sa = oa.session;
  await olaylariDinle(a);

  // ---- 2. Oturum açık, 3. program derlenmiş.
  const ac = await a.inv("lab_open", { session: sa });
  bekle(ac.ok && ac.ok.oturum >= 1, "lab_open");
  const L = ac.ok.oturum;
  const k = (komut) => a.inv("lab_command", { session: sa, oturum: L, komut });
  await sleep(2000);
  log("2_oturum_acik", await ortanca(a));
  const d = await k({ tur: "assemble", kaynak: PROGRAM, surum: 1 });
  bekle(d.ok?.veri?.tur === "derlendi" && d.ok.surum === 1, "derleme");
  await sleep(1000);
  log("3_derlenmis", await ortanca(a));

  // ---- İşlemler (gerçek komut zinciri).
  const sm = await k({ tur: "sourceMap" });
  bekle(sm.ok?.veri?.satirlar?.[0]?.satir === 2, "kaynak satırı eşleştirmesi");
  bekle((await k({ tur: "breakpoint", satir: 9, acik: true })).ok?.veri?.satirlar?.[0] === 9, "breakpoint");
  const r1 = await k({ tur: "run" });
  bekle(r1.ok?.asama === "calisiyor", "run");
  await sleep(500);
  const reg = await k({ tur: "registers" });
  bekle(reg.ok?.veri?.satir === 9 && reg.ok.asama === "duraklatildi", "kesme noktasında durdu ve registers");
  const fl = await k({ tur: "flags" });
  bekle(fl.ok?.veri?.zf === true && Array.isArray(fl.ok.veri.tanimsiz), "flags ve tanımsız bilgisi");
  const me = await k({ tur: "memory", segment: 0x100, ofset: 0x100, uzunluk: 3 });
  bekle(JSON.stringify(me.ok?.veri?.baytlar) === "[184,52,18]", "memory");
  const me2 = await k({ tur: "memory", segment: 0, ofset: 0, uzunluk: 1 << 20 });
  bekle(me2.hata?.tur === "aralik", "1 MiB bellek isteği reddedilir");
  bekle((await k({ tur: "stack", sozcuk: 4 })).ok?.veri?.sozcukler?.length === 4, "stack");
  bekle((await k({ tur: "breakpoint", satir: 9, acik: false })).ok !== undefined, "breakpoint kaldır");
  bekle((await k({ tur: "stepInto" })).ok?.veri?.satir === 10, "step into");
  bekle((await k({ tur: "stepBack" })).ok?.veri?.satir === 9, "step back");
  await k({ tur: "runToCursor", satir: 12 });
  await sleep(300);
  const reg2 = await k({ tur: "registers" });
  bekle(reg2.ok?.veri?.satir === 12, "run to cursor");
  const po = await k({ tur: "portEvents", baslangic: 0 });
  bekle(po.ok?.veri?.olaylar?.length === 2 && po.ok.veri.olaylar[0].yon === "cikis", "sanal port olayları");
  bekle((await k({ tur: "reset" })).ok?.asama === "hazir", "reset");
  await k({ tur: "stepInto" });
  await k({ tur: "stepInto" });
  await k({ tur: "stepOver" });
  await sleep(300);
  const reg3 = await k({ tur: "registers" });
  bekle(reg3.ok?.veri?.satir === 5 && reg3.ok.veri.yazmaclar.bx === 1, "step over");
  await k({ tur: "continue" });
  await sleep(300);
  const son = await k({ tur: "registers" });
  bekle(son.ok?.asama === "bitti" && son.ok.neden?.durum === "durdu", "HLT ile açıklamalı bitiş");
  bekle((await k({ tur: "stop" })).ok?.asama === "hazir", "stop");
  bekle((await k({ tur: "stepBack" })).hata?.tur === "gecersizDurum", "desteklenmeyen durum başarılı görünmez");
  const yanlis = await a.inv("lab_command", { session: sa, oturum: L, komut: { tur: "run", yol: "C:\\x.exe" } });
  bekle(yanlis.hata !== undefined, "fazladan alanlı komut reddedilir");
  const yok = await a.inv("lab_command", { session: sa, oturum: L, komut: { tur: "calistirDosya" } });
  bekle(yok.hata !== undefined, "bilinmeyen komut reddedilir");
  const dh = await k({ tur: "assemble", kaynak: "org 100h\n mov ax,\n", surum: 2 });
  bekle(dh.hata?.tur === "derleme" && dh.hata.tanilar?.[0]?.satir === 2, "derleme hatası tanılı");

  // ---- 4. Çalışıyor (sonsuz döngü), olay hızı.
  await k({ tur: "assemble", kaynak: SONSUZ, surum: 3 });
  await a.deger("(window.__lab = [], 0)");
  const rr = await k({ tur: "run" });
  await sleep(2000);
  const calisir = await ortanca(a, 3);
  log("4_calisiyor", calisir);
  const ev = (await olaylar(a)).filter((o) => o.oturum === L && o.nesil === rr.ok.nesil && o.asama === "calisiyor");
  const araliklar = ev.slice(1).map((o, i) => o.t - ev[i].t);
  log("4_olay", {
    sayi: ev.length,
    surumHep3: ev.every((o) => o.surum === 3),
    enKisaAralikMs: Math.round(Math.min(...araliklar)),
    kayip: ev.at(-1)?.kayip,
    siraArtan: ev.every((o, i) => i === 0 || o.sira > ev[i - 1].sira),
  });
  bekle(ev.length >= 25 && ev.length <= 60 && Math.min(...araliklar) >= 80, "çalışırken olaylar yaklaşık 10 Hz");
  const tp = performance.now();
  const pz = await k({ tur: "pause" });
  log("4_duraklatma_ms", Math.round(performance.now() - tp));
  bekle(pz.ok?.asama === "duraklatildi", "pause");
  bekle((await k({ tur: "continue" })).ok?.asama === "calisiyor", "continue");
  bekle((await k({ tur: "stop" })).ok?.asama === "hazir", "çalışırken stop");

  // ---- 5. 100 000 adımlık geçmiş dolu.
  await k({ tur: "assemble", kaynak: GECMIS, surum: 4 });
  await k({ tur: "run" });
  for (let i = 0; i < 100; i++) {
    await sleep(100);
    if ((await k({ tur: "registers" })).ok?.asama === "bitti") break;
  }
  const g = await k({ tur: "registers" });
  bekle(g.ok?.veri?.adim >= 100000, "geçmiş dolu (adım >= 100 000)");
  log("5_gecmis_dolu", { ...(await ortanca(a)), adim: g.ok?.veri?.adim });
  let geri = 0;
  for (; geri < 50; geri++) if (!(await k({ tur: "stepBack" })).ok) break;
  bekle(geri === 50, "dolu geçmişte geri adım");

  // ---- Laboratuvardan ayrılma ve tekrar girme.
  await k({ tur: "assemble", kaynak: SONSUZ, surum: 5 });
  await k({ tur: "run" });
  const tk = performance.now();
  bekle((await a.inv("lab_close", { oturum: L })).hata === undefined, "çalışırken lab_close");
  log("6_kapatma_ms", Math.round(performance.now() - tk));
  bekle((await k({ tur: "registers" })).hata?.tur === "eskiOturum", "kapalı oturum reddedilir");
  await sleep(1500);
  log("6_kapatildiktan_sonra", await ortanca(a));
  const ac2 = await a.inv("lab_open", { session: sa });
  bekle(ac2.ok?.oturum > L, "laboratuvara tekrar girme");
  const L2 = ac2.ok.oturum;

  // ---- Derleme sırasında kapanış.
  const once = kumArtiklari();
  const derP = a.inv("lab_command", { session: sa, oturum: L2, komut: { tur: "assemble", kaynak: BUYUK, surum: 1 } });
  await sleep(30);
  await a.inv("lab_close", { oturum: L2 });
  const derS = await derP;
  log("7_derlemede_kapanis", { yanit: derS.hata?.tur ?? "tamamlandı" });
  bekle(["iptal", "eskiOturum", undefined].includes(derS.hata?.tur), "derlemede kapanış çökme olarak bildirilmez");
  await sleep(1500);
  bekle(nasmSurecleri() === 0, "derlemede kapanış sonrası NASM süreci kalmadı");
  const sonra = kumArtiklari();
  bekle(sonra.temp === 0 && sonra.appContainerProfili <= once.appContainerProfili, "derlemede kapanış sonrası kum artığı yok");

  // ---- Profil değiştirme (program çalışırken), eski sonuçların yeni profile ulaşmaması.
  const ac3 = await a.inv("lab_open", { session: sa });
  const L3 = ac3.ok.oturum;
  const k3 = (komut, s = sa) => a.inv("lab_command", { session: s, oturum: L3, komut });
  await k3({ tur: "assemble", kaynak: SONSUZ, surum: 1 });
  await k3({ tur: "run" });
  await sleep(300);
  const pb = (await a.inv("profile_create", { name: "Lab Sınama B", avatar: 2 })).ok;
  const ob = (await a.inv("profile_open", { id: pb.id })).ok;
  const tDegisim = await a.deger("performance.now()");
  await sleep(1500);
  const eskiOlay = (await olaylar(a)).filter((o) => o.oturum === L3 && o.t > tDegisim.ok + 100);
  bekle(eskiOlay.length === 0, "profil değişince eski oturum olayı gelmez");
  bekle((await k3({ tur: "registers" })).hata?.tur === "eskiOturum", "profil değişince eski oturum reddedilir");
  bekle((await k3({ tur: "registers" }, ob.session)).hata?.tur === "eskiOturum", "yeni profil anahtarıyla eski oturum reddedilir");
  bekle((await a.inv("lab_open", { session: sa })).hata?.tur === "profil", "eski profil anahtarıyla lab açılamaz");
  const ac4 = await a.inv("lab_open", { session: ob.session });
  bekle(ac4.ok?.oturum > L3, "yeni profilde laboratuvar açılır");

  // ---- Diğer modüller laboratuvar hatalarından sonra çalışır.
  const nl = await a.inv("note_list", { session: ob.session, trash: false, query: null });
  bekle(nl.ok !== undefined, "laboratuvar sonrası not listesi çalışır");
  const wl = await a.inv("workspace_load", { session: ob.session });
  bekle(wl.ok !== undefined, "laboratuvar sonrası çalışma alanı yüklenir");
  await a.inv("lab_close", { oturum: ac4.ok.oturum });

  // ---- Tekrarlı açma ve kapatma.
  for (let i = 0; i < 30; i++) {
    const o = await a.inv("lab_open", { session: ob.session });
    await a.inv("lab_command", {
      session: ob.session,
      oturum: o.ok.oturum,
      komut: { tur: "assemble", kaynak: SONSUZ, surum: 1 },
    });
    await a.inv("lab_command", { session: ob.session, oturum: o.ok.oturum, komut: { tur: "run" } });
    await a.inv("lab_close", { oturum: o.ok.oturum });
  }
  await sleep(1500);
  log("8_30_ac_kapat_sonrasi", await ortanca(a));

  // ---- Sonsuz döngü sırasında uygulama kapanışı.
  const o5 = await a.inv("lab_open", { session: ob.session });
  await a.inv("lab_command", { session: ob.session, oturum: o5.ok.oturum, komut: { tur: "assemble", kaynak: SONSUZ, surum: 1 } });
  await a.inv("lab_command", { session: ob.session, oturum: o5.ok.oturum, komut: { tur: "run" } });
  await sleep(300);
  const cms = await cikis(a);
  log("9_sonsuz_dongude_cikis_ms", cms);
  bekle(cms !== null && cms < 5000, "sonsuz döngüde uygulama kapanır");
  await sleep(500);
  bekle(nasmSurecleri() === 0 && kumArtiklari().temp === 0, "çıkış sonrası NASM süreci ve kum artığı yok");

  // ---- Uygulamayı yeniden açma.
  a = await baslat(EXE);
  const pl = (await a.inv("profile_list")).ok;
  bekle(pl?.profiles?.length >= 2 || JSON.stringify(pl).includes("Lab Sınama B"), "yeniden açılışta profiller korunur");
  const ob2 = (await a.inv("profile_open", { id: pb.id })).ok;
  bekle((await a.inv("lab_command", { session: ob2.session, oturum: L3, komut: { tur: "registers" } })).hata?.tur === "eskiOturum", "önceki süreçten kalan oturum kimliği reddedilir");
  const o6 = await a.inv("lab_open", { session: ob2.session });
  const d6 = await a.inv("lab_command", { session: ob2.session, oturum: o6.ok.oturum, komut: { tur: "assemble", kaynak: PROGRAM, surum: 1 } });
  bekle(d6.ok?.asama === "hazir", "yeniden açılışta laboratuvar çalışır");
  await cikis(a);

  // ---- Eksik ve bozuk NASM (yalıtılmış ikili yolu ortam değişkeniyle).
  for (const [ad, yol] of [
    ["eksik", join(WORK, "yok", "nasm.exe")],
    ["bozuk", (() => {
      const kaynak = join(resolve(EXE, "../../../../../../crates/lab8086/ext/nasm/acik/nasm-3.02/nasm.exe"));
      const hedef = join(WORK, "bozuk-nasm.exe");
      copyFileSync(kaynak, hedef);
      const b = readFileSync(hedef);
      b[b.length - 100] ^= 1;
      writeFileSync(hedef, b);
      return hedef;
    })()],
  ]) {
    const n = await baslat(EXE, { PRAXBYTE_NASM: yol });
    const s = (await n.inv("profile_open", { id: pb.id })).ok.session;
    const o = await n.inv("lab_open", { session: s });
    const r = await n.inv("lab_command", { session: s, oturum: o.ok.oturum, komut: { tur: "assemble", kaynak: PROGRAM, surum: 1 } });
    log(`10_nasm_${ad}`, r.hata);
    bekle(r.hata?.tur === "nasmYok" && !r.hata.mesaj.includes("\\"), `${ad} NASM: derleme yapılmaz, açıklamalı hata (iletide yol yok)`);
    bekle((await n.inv("note_list", { session: s, trash: false, query: null })).ok !== undefined, `${ad} NASM: diğer modüller çalışır`);
    await cikis(n);
  }

  log("basarisiz", basarisiz);
  writeFileSync(join(WORK, "lab-kabul.json"), JSON.stringify(sonuc, null, 2));
  process.exit(basarisiz.length ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(3);
});
