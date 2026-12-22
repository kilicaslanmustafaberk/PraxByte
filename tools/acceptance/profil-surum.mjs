// 0.7.3D profil sürüm geçişi kabulü. Yalnız geçici klasörde oluşturulan sentetik profil
// kullanılır; gerçek kullanıcı profillerine dokunulmaz. İki gerçek EXE sırayla aynı geçici veri
// klasörüyle açılır: yeni → eski → yeni. Komutlar WebView2 hata ayıklama bağlantısı üzerinden
// uygulamanın kendi Tauri köprüsüyle çağrılır.
//
// Kullanım: node tools/acceptance/profil-surum.mjs <yeni.exe> <eski.exe> [--hata] [--yedek]
// --hata: ikinci yeni açılıştan önce C++ dosya tablosuna yazmayı engelleyen geçici tetikleyici
// eklenir. Beklenen: açılış veya kayıt hata verir, veriler kaybolmaz, tetikleyici kaldırılınca
// her şey yerinde olur.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { cdpBaslat, cdpCikis } from "./lab-cdp.mjs";

const [yeniExe, eskiExe] = process.argv.slice(2, 4).map((p) => resolve(p));
const hataKipi = process.argv.includes("--hata");
// --ilk <exe>: ilk verileri bu EXE yazar (ör. C++ dosyalarını drafts tablosuna yazan 0.7.3C.1
// adayı). Ardından yeni sürüm bir kez açılıp taşımayı yapar, sonra eski sürüm denenir.
const ilkIndis = process.argv.indexOf("--ilk");
const ilkExe = ilkIndis > 0 ? resolve(process.argv[ilkIndis + 1]) : null;
const work = mkdtempSync(join(tmpdir(), "pb-surum-"));
writeFileSync(join(work, "surum-test.marker"), "1");
// --yedek yalnız bu testin ürettiği geçici uygulama dizinini kullanır.
const yedekKipi = process.argv.includes("--yedek");
const uygulama = join(work, "uygulama");
const veri = join(uygulama, "veri");
const yedekler = join(work, "yedekler");
function yedekIslemi(islem, hedef) {
  // Windows PowerShell kendi yerleşik modüllerini bulsun.
  const ortam = { ...process.env };
  delete ortam[Object.keys(ortam).find(k => k.toLowerCase() === "psmodulepath")];
  execFileSync("powershell.exe", [
    "-NoProfile", "-NonInteractive", "-File",
    join(import.meta.dirname, "../surum/Profil-Yedegi.ps1"),
    "-Islem", islem, "-Hedef", hedef, "-UygulamaKlasoru", uygulama,
  ], { windowsHide: true, env: ortam });
}
const env = {
  ...process.env,
  PRAXBYTE_AYAR_KLASORU: uygulama,
  PRAXBYTE_VERI_KLASORU: veri,
  TEMP: work,
  TMP: work,
};
const sonuc = [];
const kaydet = (ad, durum, ayrinti = "") => {
  sonuc.push({ ad, durum, ayrinti });
  console.log(
    `${durum ? "GEÇTİ" : "KALDI"}  ${ad}${ayrinti ? "  " + ayrinti : ""}`,
  );
};

const gorunum = {
  anchor: { line: 1, column: 1 },
  head: { line: 1, column: 1 },
  scrollTop: 0,
};
const taslak = (id, language, code) => ({
  id,
  code,
  context: { language, view: gorunum, step: 0 },
});

async function ac(exe) {
  const a = await cdpBaslat(exe, { env, udf: join(work, "web") });
  const inv = async (c, args = {}) => {
    const r = await a.inv(c, args);
    if (r.hata !== undefined)
      throw Error(typeof r.hata === "string" ? r.hata : JSON.stringify(r.hata));
    return r.ok;
  };
  return { a, inv };
}

function profilDosyasi() {
  const d = readdirSync(veri).find((x) => /^[0-9a-f]{32}$/.test(x));
  return join(veri, d, "profil.sqlite");
}

let profil;
try {
  // 1. Yeni sürüm: sentetik profil ve tüm veri türleri.
  {
    const { a, inv } = await ac(ilkExe ?? yeniExe);
    const p = await inv("profile_create", {
      name: "Sentetik Çığır",
      avatar: 2,
    });
    profil = p.id;
    const o = await inv("profile_open", { id: profil });
    const s = o.session;
    const ws = await inv("workspace_load", { session: s });
    let rev = ws.revision;
    rev = await inv("draft_save", {
      session: s,
      revision: rev,
      draft: taslak("ornek-cpp", "cpp", "// örnek taslağı ğüş"),
    });
    rev = await inv("draft_save", {
      session: s,
      revision: rev,
      draft: taslak("lab-yeni1", "asm8086", "mov ax, 1 ; yeni"),
    });
    rev = await inv("draft_save", {
      session: s,
      revision: rev,
      draft: taslak("cpp-ödev_1", "cpp", "int main(){return 0;} // çğü"),
    });
    rev = await inv("draft_save", {
      session: s,
      revision: rev,
      draft: taslak("cpp-Ödev2", "cpp", "// ikinci"),
    });
    await inv("lesson_mark", {
      session: s,
      lessonId: "asm.a01",
      completed: true,
      review: false,
    });
    await inv("lesson_mark", {
      session: s,
      lessonId: "cpp.c01",
      completed: false,
      review: true,
    });
    const n1 = await inv("note_create", { session: s });
    await inv("note_save", {
      session: s,
      id: n1.id,
      revision: n1.revision,
      title: "Not Çığ",
      body: "gövde şü",
    });
    const n2 = await inv("note_create", { session: s });
    await inv("note_save", {
      session: s,
      id: n2.id,
      revision: n2.revision,
      title: "Çöpe",
      body: "silinecek",
    });
    await inv("note_action", { session: s, id: n2.id, action: "trash" });
    await inv("settings_save", {
      document: { version: 1, editor: { kind: "codemirror" } },
    });
    kaydet(
      "Yeni sürümde sentetik veriler yazıldı",
      true,
      `profil ${profil.slice(0, 6)}…`,
    );
    await cdpCikis(a);
  }

  if (ilkExe) {
    const { a, inv } = await ac(yeniExe);
    const o = await inv("profile_open", { id: profil });
    const ws = await inv("workspace_load", { session: o.session });
    const ids = ws.drafts.map((d) => d.id);
    kaydet(
      "Yeni sürüm önceki adayın C++ dosyalarını taşır",
      ids.includes("cpp-ödev_1") && ids.includes("cpp-Ödev2"),
      ids.join(","),
    );
    await cdpCikis(a);
  }

  if (yedekKipi) {
    yedekIslemi("Yedekle", yedekler);
    kaydet("Adayın SQLite verileri yedeklendi", readdirSync(yedekler).length === 1);
  }

  // 2. Eski sürüm: her şey okunabilmeli, yeni kayıtlar sessizce kaybolmamalı.
  {
    const { a, inv } = await ac(eskiExe);
    const liste = await inv("profile_list");
    kaydet(
      "Eski sürüm profili listeler",
      liste.profiles.some((x) => x.id === profil),
    );
    const o = await inv("profile_open", { id: profil });
    const s = o.session;
    kaydet(
      "Eski sürüm profil bilgisi",
      o.profile.displayName === "Sentetik Çığır",
      o.profile.displayName,
    );
    let ws = null;
    try {
      ws = await inv("workspace_load", { session: s });
      kaydet(
        "Eski sürüm çalışma alanını açar",
        true,
        `${ws.drafts.length} taslak`,
      );
    } catch (e) {
      kaydet(
        "Eski sürüm çalışma alanını açar",
        false,
        String(e.message).slice(0, 80),
      );
    }
    if (ws) {
      const ids = ws.drafts.map((d) => d.id).sort();
      kaydet(
        "Eski sürüm lab ve örnek taslaklarını görür",
        ids.includes("lab-yeni1") && ids.includes("ornek-cpp"),
        ids.join(","),
      );
      let rev = ws.revision;
      rev = await inv("draft_save", {
        session: s,
        revision: rev,
        draft: taslak("lab-eski1", "asm8086", "mov bx, 2 ; eski"),
      });
      rev = await inv("draft_save", {
        session: s,
        revision: rev,
        draft: taslak("ornek-cpp", "cpp", "// eski sürüm düzenledi"),
      });
      kaydet("Eski sürüm yazabilir", true);
    }
    const l1 = await inv("lesson_progress", {
      session: s,
      lessonId: "asm.a01",
    });
    const l2 = await inv("lesson_progress", {
      session: s,
      lessonId: "cpp.c01",
    });
    kaydet(
      "Eski sürüm ders ilerlemesi",
      l1.completed && !l1.review && l2.review && !l2.completed,
    );
    await inv("lesson_mark", {
      session: s,
      lessonId: "asm.a02",
      completed: true,
      review: true,
    });
    const notlar = await inv("note_list", {
      session: s,
      trash: false,
      query: null,
    });
    const cop = await inv("note_list", {
      session: s,
      trash: true,
      query: null,
    });
    const nt = JSON.stringify(notlar),
      ct = JSON.stringify(cop);
    kaydet(
      "Eski sürüm not ve çöp kutusu",
      nt.includes("Not Çığ") && ct.includes("Çöpe") && !nt.includes("Çöpe"),
    );
    const ayar = await inv("settings_load");
    kaydet(
      "Eski sürüm cihaz ayarları",
      ayar?.document?.version === 1 && !ayar.recovered,
      JSON.stringify(ayar?.document ?? null).slice(0, 60),
    );
    await cdpCikis(a);
  }

  if (hataKipi) {
    // Yeni sürümün C++ dosya tablosuna yazması engellenir.
    const db = new DatabaseSync(profilDosyasi());
    const var_ = db
      .prepare("SELECT name FROM sqlite_master WHERE name='cpp_files'")
      .get();
    if (var_)
      db.exec(
        "CREATE TRIGGER pb_hata BEFORE INSERT ON cpp_files BEGIN SELECT RAISE(ABORT,'test'); END;",
      );
    db.close();
    const { a, inv } = await ac(yeniExe);
    let acildi = true;
    try {
      const o = await inv("profile_open", { id: profil });
      const ws = await inv("workspace_load", { session: o.session });
      const c = ws.drafts.find((d) => d.id === "cpp-ödev_1");
      kaydet(
        "Hata enjeksiyonunda C++ dosyası korunur",
        !!c && c.code.includes("çğü"),
      );
      try {
        await inv("draft_save", {
          session: o.session,
          revision: ws.revision,
          draft: taslak("cpp-yeni3", "cpp", "// engel"),
        });
        kaydet("Engellenen kayıt hata verir", false, "kayıt başarılı göründü");
      } catch (e) {
        kaydet(
          "Engellenen kayıt hata verir",
          true,
          String(e.message).slice(0, 60),
        );
      }
    } catch (e) {
      acildi = false;
      kaydet(
        "Hata enjeksiyonunda açılış güvenli durur",
        true,
        String(e.message).slice(0, 60),
      );
    }
    await cdpCikis(a);
    const db2 = new DatabaseSync(profilDosyasi());
    db2.exec("DROP TRIGGER IF EXISTS pb_hata");
    db2.close();
    kaydet(
      "Hata enjeksiyonu tamamlandı",
      true,
      acildi ? "açılış sürdü" : "açılış durdu",
    );
  }

  // 3. Yeni sürüme dönüş: yeni kayıtlar ve eski sürümün yazdıkları birlikte görünmeli.
  {
    const { a, inv } = await ac(yeniExe);
    const o = await inv("profile_open", { id: profil });
    const s = o.session;
    const ws = await inv("workspace_load", { session: s });
    const m = Object.fromEntries(ws.drafts.map((d) => [d.id, d.code]));
    kaydet(
      "C++ dosyaları geri döner",
      m["cpp-ödev_1"]?.includes("çğü") && m["cpp-Ödev2"] === "// ikinci",
    );
    kaydet(
      "Eski sürümün yazdıkları görünür",
      m["lab-eski1"]?.includes("eski") &&
        m["ornek-cpp"]?.includes("eski sürüm"),
    );
    kaydet("Önceki lab dosyası korunur", m["lab-yeni1"]?.includes("yeni"));
    const l3 = await inv("lesson_progress", {
      session: s,
      lessonId: "asm.a02",
    });
    kaydet("Eski sürümün ders işareti görünür", l3.completed && l3.review);
    const cop = await inv("note_list", {
      session: s,
      trash: true,
      query: null,
    });
    kaydet("Çöp kutusu korunur", JSON.stringify(cop).includes("Çöpe"));
    await cdpCikis(a);
  }
  if (yedekKipi) {
    const ilk = readdirSync(yedekler)[0];
    for (let i = 0; i < 3; i++) {
      yedekIslemi("Yedekle", yedekler);
      await new Promise((resolve) => setTimeout(resolve, 1050));
    }
    const kopyalar = readdirSync(yedekler).sort();
    for (const ad of kopyalar.slice(-3)) yedekIslemi("Dogrula", join(yedekler, ad));
    kaydet("Son üç yedek doğrulandı", kopyalar.length === 4);
    yedekIslemi("GeriYukle", join(yedekler, ilk));
    const { a, inv } = await ac(yeniExe);
    try {
      const { session } = await inv("profile_open", { id: profil });
      const ws = await inv("workspace_load", { session });
      const m = Object.fromEntries(ws.drafts.map((d) => [d.id, d.code]));
      kaydet("Geri yüklenen adayda C++ ve Assembly ilk kayıtta",
        m["cpp-ödev_1"]?.includes("çğü") && m["lab-yeni1"]?.includes("yeni") &&
        !m["lab-eski1"] && m["ornek-cpp"]?.includes("ğüş"));
      const l = await inv("lesson_progress", { session, lessonId: "asm.a01" });
      kaydet("Geri yüklenen ders ilerlemesi", l.completed && !l.review);
    } finally {
      await cdpCikis(a);
    }
  }
} catch (e) {
  kaydet("Beklenmeyen hata", false, String(e?.message ?? e).slice(0, 200));
} finally {
  try {
    rmSync(work, { recursive: true, force: true });
  } catch {}
}
const kalan = sonuc.filter((x) => !x.durum).length;
console.log(`Sonuç: ${sonuc.length - kalan}/${sonuc.length}`);
process.exit(kalan ? 1 : 0);
