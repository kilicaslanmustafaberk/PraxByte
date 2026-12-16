// Eğitim içeriği otomatik kalite kontrolü (0.6C.7). Çalıştırma: node tools/egitim/kalite.mjs
// Yalnız yapısal ve tutarlılık denetimleri yapar. Teknik anlam doğruluğu, pedagojik uygunluk ve
// anlamsal tekrar insan incelemesi gerektirir (KALITE_KONTROL.md); testlerin geçmesi içeriği doğru yapmaz.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const readJson = (p) => JSON.parse(readFileSync(join(ROOT, p), "utf8"));
const ID = /^[a-z0-9]+(\.[A-Za-z0-9-]+)*$/;
const NOT_8086 =
  /\b(E[A-D]X|R[A-D]X|E[SD]I|E[SB]P|FS|GS|MOVZX|MOVSX|PUSHA|POPA|ENTER|LEAVE|BOUND|INSB|OUTSB|CWDE|CDQ)\b/;
const SHIFT_IMM = /^(SHL|SAL|SHR|SAR|ROL|ROR|RCL|RCR) [A-Z]+, (\d+)/;

/** Müfredat, üretim durumu ve kaynak kaydını denetler. Girdiler saf veridir; test bozuk kopya verebilir. */
export function checkCurriculum(doc, status, sources) {
  const errors = [];
  const warnings = [];
  const err = (m) => errors.push(m);
  const lang = doc.dil?.id;
  const ids = new Map();
  const seen = (id, kind) => {
    if (!id || !ID.test(id)) err(`Geçersiz kimlik (${kind}): ${id}`);
    else if (ids.has(id)) err(`Yinelenen kimlik: ${id}`);
    else ids.set(id, kind);
  };
  const srcIds = new Set(sources.kaynaklar.map((s) => s.id));
  const topics = [];
  const titles = new Map();
  for (const lv of doc.seviyeler ?? []) {
    seen(lv.id, "seviye");
    if (!lv.id?.startsWith(`${lang}.`))
      err(`Seviye dil önekinde değil: ${lv.id}`);
    if (!lv.sinir) err(`Seviye sınırı yok: ${lv.id}`);
    for (const m of lv.moduller ?? []) {
      seen(m.id, "modül");
      if (!m.id?.startsWith(`${lang}.`))
        err(`Modül dil önekinde değil: ${m.id}`);
      if (!m.baslik || !m.amac) err(`Modül başlığı veya amacı eksik: ${m.id}`);
      if (!m.konular?.length) err(`Modülde konu yok: ${m.id}`);
      for (const t of m.konular ?? []) {
        seen(t.id, "konu");
        if (!t.id?.startsWith(`${m.id}.`))
          err(`Konu modül önekinde değil: ${t.id}`);
        if (!t.baslik) err(`Konu başlığı yok: ${t.id}`);
        if (!t.hedefler?.length) err(`Öğrenme hedefi yok: ${t.id}`);
        if (!t.altBasliklar?.length) err(`Alt başlık yok: ${t.id}`);
        const key = t.baslik?.toLocaleLowerCase("tr");
        if (titles.has(key))
          err(`Yinelenen konu başlığı: ${t.id} ve ${titles.get(key)}`);
        titles.set(key, t.id);
        for (const s of t.altBasliklar ?? []) {
          seen(s.id, "alt başlık");
          if (!s.id?.startsWith(`${t.id}.`))
            err(`Alt başlık konu önekinde değil: ${s.id}`);
          if (!s.baslik) err(`Alt başlık adı yok: ${s.id}`);
        }
        for (const k of t.kaynaklar ?? []) {
          if (!srcIds.has(k.kaynak))
            err(`Kayıtsız kaynak ${k.kaynak}: ${t.id}`);
          if (!k.bolum) err(`Kaynak bölümü yok: ${t.id}`);
        }
        if (!t.kaynaklar?.length)
          (t.not ? warnings : errors).push(
            `Kaynaksız konu${t.not ? " (gerekçeli)" : ""}: ${t.id}`,
          );
        topics.push(t);
      }
    }
  }
  const order = new Map(topics.map((t, i) => [t.id, i]));
  for (const t of topics) {
    for (const p of [...(t.onBilgi ?? []), ...(t.ilgiliOnceki ?? [])]) {
      if (!order.has(p)) err(`Kırık konu bağlantısı ${t.id} → ${p}`);
      else if (order.get(p) >= order.get(t.id))
        err(`Ön bilgi önerilen sırada sonra geliyor: ${t.id} → ${p}`);
    }
  }
  // Döngüsel ön koşul (sıra denetiminden bağımsız).
  const state = new Map();
  const byId = new Map(topics.map((t) => [t.id, t]));
  const visit = (id, path) => {
    if (state.get(id) === 1)
      return err(`Döngüsel ön koşul: ${[...path, id].join(" → ")}`);
    if (state.get(id) === 2 || !byId.has(id)) return;
    state.set(id, 1);
    for (const p of byId.get(id).onBilgi ?? []) visit(p, [...path, id]);
    state.set(id, 2);
  };
  for (const t of topics) visit(t.id, []);
  for (const g of [
    ...(doc.birlesikUygulamalar ?? []),
    ...(doc.projeler ?? []),
  ]) {
    seen(g.id, "birleşik/proje");
    for (const r of g.gerekli ?? [])
      if (!order.has(r)) err(`Kırık bağlantı ${g.id} → ${r}`);
  }
  if ((doc.projeler ?? []).length !== 3)
    err(`Dil sonu proje sayısı 3 değil: ${doc.projeler?.length}`);
  for (const g of doc.birlesikUygulamalar ?? [])
    if (g.uygulamaSayisi !== 3)
      err(`Birleşik uygulama sayısı 3 değil: ${g.id}`);
  // Üretim durumu (geliştirme ilerlemesi; öğrenci ilerlemesi profil veritabanındadır).
  const st = status.diller?.[lang]?.konular ?? {};
  for (const t of topics) {
    const s = st[t.id];
    if (!s) {
      err(`Üretim durumunda yok: ${t.id}`);
      continue;
    }
    if (!status.asamalar[s.asama]) err(`Geçersiz aşama ${s.asama}: ${t.id}`);
    if (!status.dogrulamaDurumlari[s.teknikDogrulama])
      err(`Geçersiz doğrulama ${s.teknikDogrulama}: ${t.id}`);
    if (!status.alistirmaDurumlari[s.alistirma])
      err(`Geçersiz alıştırma durumu ${s.alistirma}: ${t.id}`);
    if (
      s.asama === "tamamlandi" &&
      (s.teknikDogrulama !== "dogrulandi" || s.alistirma !== "hazir")
    )
      err(`Tamamlandı ama doğrulama/alıştırma eksik: ${t.id}`);
    if ((s.uygulamaDersi ?? null) !== (t.uygulamaDersi ?? null))
      err(`Uygulama dersi eşleşmiyor: ${t.id}`);
  }
  for (const id of Object.keys(st))
    if (!order.has(id)) err(`Durumda fazla (kullanılmayan) konu: ${id}`);
  return { errors, warnings, topics };
}

const traceKey = (code) =>
  code
    .map((l) =>
      l
        .replace(/;.*/, "")
        .replace(/\b[A-D]X\b/g, "R")
        .replace(/\b\d+\b/g, "#")
        .trim(),
    )
    .join("|");

/** Uygulamadaki ders verisini denetler: eşleme, alıştırmalar, örnek sonuçları, 8086 sınırı, tekrar. */
export function checkLessons(lessons, topics, t) {
  const errors = [];
  const warnings = [];
  const err = (m) => errors.push(m);
  const mapped = new Set(topics.map((x) => x.uygulamaDersi).filter(Boolean));
  const paragraphs = new Map();
  for (const l of lessons) {
    if (!mapped.has(l.id)) err(`Müfredatta karşılığı olmayan ders: ${l.id}`);
    if (!l.intro?.length || !l.details?.length)
      err(`Kısa veya ayrıntılı anlatım eksik: ${l.id}`);
    if (!l.sources?.length) err(`Ders kaynağı yok: ${l.id}`);
    for (const s of [...l.intro, ...l.details])
      for (const p of s.paragraphs) {
        if (paragraphs.has(p))
          warnings.push(`Tekrarlanan paragraf: ${l.id} / ${s.heading}`);
        paragraphs.set(p, l.id);
      }
    const codeLines = [...l.demo.code];
    const d = l.demo;
    for (const s of d.steps.slice(1)) {
      const want = t.traceMov(d.code.slice(0, s.line + 1), d.steps[0].values);
      for (const r of d.registers)
        if (want[r] !== s.values[r])
          err(`Geçersiz örnek sonucu ${l.id} adım ${s.line + 1} ${r}`);
    }
    const levels = l.exercises.map((g) => g.make(0).level).join(",");
    if (levels !== "Kolay,Orta,Zor")
      err(`Üç ana alıştırma (Kolay, Orta, Zor) yok: ${l.id}`);
    for (const g of l.exercises) {
      if (!(g.version >= 1)) err(`Üreteç sürümü yok: ${g.id}`);
      const shapes = new Set();
      for (let seed = 0; seed < 50; seed++) {
        const e = g.make(seed);
        codeLines.push(...e.code);
        shapes.add(traceKey(e.code));
        if (e.id !== g.id || e.seed !== seed)
          err(`Üreteç kimliği/tohumu tutarsız: ${g.id}`);
        if (!e.hints.length || !e.solution.length)
          err(`İpucu veya çözüm yok: ${g.id}`);
        if (e.kind === "choice")
          for (const q of e.questions)
            if (!q.options.includes(q.answer))
              err(`Cevap seçeneklerde yok: ${g.id} tohum ${seed}`);
        if (e.kind === "predict") {
          const end = t.traceMov(e.code, {});
          for (const r of e.registers)
            if (end[r] !== e.answer[r])
              err(`Geçersiz cevap: ${g.id} tohum ${seed} ${r}`);
        }
        if (
          e.kind === "complete" &&
          t.checkMov(e.solution[0], e.expect) !== "ok"
        )
          err(`Çözüm denetimden geçmiyor: ${g.id} tohum ${seed}`);
      }
      if (shapes.size < 2)
        warnings.push(
          `Tek kurgu ailesi (yalnız yazmaç/sayı değişiyor): ${g.id}`,
        );
    }
    if (l.course?.id === "asm8086")
      for (const raw of codeLines) {
        const line = t.normalizeAsm(raw);
        const sh = SHIFT_IMM.exec(line);
        if (NOT_8086.test(line) || (sh && sh[2] !== "1"))
          err(`8086'da olmayan biçim: ${l.id}: ${raw}`);
      }
  }
  for (const id of mapped)
    if (!lessons.some((l) => l.id === id))
      err(`Müfredatta olup uygulamada olmayan ders: ${id}`);
  return { errors, warnings };
}

export async function checkAll() {
  const status = readJson("EGITIM_DURUMU.json");
  const sources = readJson("egitim/kaynaklar.json");
  const errors = [];
  const warnings = [];
  const topics = [];
  for (const [lang, info] of Object.entries(status.diller)) {
    const r = checkCurriculum(readJson(info.mufredat), status, sources);
    errors.push(...r.errors.map((e) => `[${lang}] ${e}`));
    warnings.push(...r.warnings.map((w) => `[${lang}] ${w}`));
    topics.push(...r.topics);
  }
  const lessonsUrl = pathToFileURL(
    join(ROOT, "apps/desktop/src/lessons/index.ts"),
  ).href;
  const typesUrl = pathToFileURL(
    join(ROOT, "apps/desktop/src/lessons/types.ts"),
  ).href;
  const { LESSONS } = await import(lessonsUrl);
  const types = await import(typesUrl);
  const l = checkLessons(LESSONS, topics, types);
  errors.push(...l.errors);
  warnings.push(...l.warnings);
  const pendingReview = topics.filter(
    (t) =>
      status.diller[t.id.split(".")[0]].konular[t.id]?.teknikDogrulama !==
      "dogrulandi",
  ).length;
  return { errors, warnings, topics: topics.length, pendingReview };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const r = await checkAll();
  console.log(
    `Konu: ${r.topics} · hata: ${r.errors.length} · uyarı: ${r.warnings.length} · insan incelemesi bekleyen konu: ${r.pendingReview}`,
  );
  for (const e of r.errors) console.log(`HATA  ${e}`);
  for (const w of r.warnings) console.log(`UYARI ${w}`);
  process.exitCode = r.errors.length ? 1 : 0;
}
