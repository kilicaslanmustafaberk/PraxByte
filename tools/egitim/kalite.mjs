// Eğitim içeriği otomatik kalite kontrolü (0.6C.7, 0.6C.8). Çalıştırma: node tools/egitim/kalite.mjs
// Yalnız yapısal ve tutarlılık denetimleri yapar. Teknik anlam doğruluğu, pedagojik uygunluk ve
// anlamsal tekrar insan incelemesi gerektirir (KALITE_KONTROL.md); testlerin geçmesi içeriği doğru yapmaz.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const readJson = (p) => JSON.parse(readFileSync(join(ROOT, p), "utf8"));
const ID = /^[a-z0-9]+(\.[A-Za-z0-9-]+)*$/;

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
  if ((doc.projeler ?? []).length < 3)
    err(`Dil sonu proje sayısı 3'ten az: ${doc.projeler?.length}`);
  for (const g of doc.birlesikUygulamalar ?? [])
    if (g.uygulamaSayisi !== 3)
      err(`Birleşik uygulama sayısı 3 değil: ${g.id}`);
  // Birleşik uygulama dersi ancak gerekli konuların dersleri varken yazılabilir.
  const combined = [];
  for (const g of doc.birlesikUygulamalar ?? []) {
    if (!g.uygulamaDersi) continue;
    combined.push({ id: g.id, uygulamaDersi: g.uygulamaDersi });
    for (const r of g.gerekli ?? [])
      if (!byId.get(r)?.uygulamaDersi)
        err(`Birleşik uygulamanın ön koşulu henüz derslenmedi: ${g.id} → ${r}`);
  }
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
  return { errors, warnings, topics, combined };
}

/**
 * Uygulamadaki ders içeriğini denetler: müfredat eşlemesi, anlatım parçaları, hazır örnek,
 * alıştırma seviyeleri ve kurgu aileleri, örnek çözümlerin kabulü, 8086 uyumu, tekrar.
 * `api`: { check, demoSteps, checkChoice, checkPredict, checkWrite } (src/lessons).
 */
export function checkLessons(catalog, contents, topics, api, seeds = 50) {
  const errors = [];
  const warnings = [];
  const err = (m) => errors.push(m);
  const byLesson = new Map(
    topics.filter((t) => t.uygulamaDersi).map((t) => [t.uygulamaDersi, t]),
  );
  const paragraphs = new Map();
  const suffixErrors = new Set();
  const checkSuffixes = (where, text) => {
    if (!api.ek) return;
    // T-SQL metin sabiti (N'ama') Türkçe ek değildir.
    const metin = where.startsWith("tsql.")
      ? text.replace(/\bN'[^']*'/g, "")
      : text;
    for (const m of metin.matchAll(
      /(?<![\w.])([+−-]?\d+|[A-Z]{1,4})'([a-zçğıöşü]+)/g,
    )) {
      const [whole, base, tail] = m;
      if (!/^[aeıioöuüyndt]/.test(tail)) continue;
      const ok = ["i", "in", "e", "de", "den", "dir"].some((k) =>
        tail.startsWith(api.ek(base, k).split("'")[1]),
      );
      if (!ok)
        suffixErrors.add(`Türkçe ek okunuşa uymuyor: ${where}: "${whole}"`);
    }
  };
  for (const meta of catalog) {
    const l = contents.get(meta.id);
    if (!l) {
      err(`Ders içeriği yüklenemedi: ${meta.id}`);
      continue;
    }
    // 8086 dersleri simülatörle, C++ dersleri bu araçta yalnız yapısal olarak denetlenir;
    // C++ örneklerinin derleyiciyle sınanması tools/egitim/cpp-dogrula.mjs ile yapılır (0.7.1).
    // T-SQL sonuçlarının bağımsız denetimi tools/egitim/sql-dogrula.mjs ile yapılır (0.8.0A).
    // JavaScript örnekleri, soruları ve projeleri tools/egitim/js-dogrula.mjs ile çalıştırılır (0.9.5).
    const asm = ![
      "cpp",
      "tsql",
      "javascript",
      "web",
      "git",
      "python",
      "c",
      "elektronik",
      "donanim",
    ].includes(meta.course?.id);
    const topic = byLesson.get(meta.id);
    if (!topic) err(`Müfredatta karşılığı olmayan ders: ${meta.id}`);
    else if (l.topic !== topic.id)
      err(`Ders başka konuya bağlı: ${meta.id} → ${l.topic}`);
    if (!l.why || !l.use) err(`"Neden" veya "nerede" yok: ${meta.id}`);
    if (!l.intro?.length) err(`Kısa anlatım yok: ${meta.id}`);
    if (!l.terms?.length) err(`Terim açıklaması yok: ${meta.id}`);
    if (!l.mistakes?.length) err(`Sık hata yok: ${meta.id}`);
    if (!l.sources?.length) err(`Ders kaynağı yok: ${meta.id}`);
    for (const s of [...l.intro, ...l.details])
      for (const p of s.paragraphs) {
        if (paragraphs.has(p))
          warnings.push(
            `Tekrarlanan paragraf: ${meta.id} / ${s.heading} (ayrıca ${paragraphs.get(p)})`,
          );
        else paragraphs.set(p, meta.id);
      }
    const izler = [
      ...(l.trace ? [l.trace] : []),
      ...l.intro
        .filter((s) => s.izleme)
        .map((s) => ({ ...s.izleme, code: s.code ?? [], output: s.output })),
    ];
    for (const t of izler) {
      if (
        t.output &&
        JSON.stringify(t.output) !== JSON.stringify(t.steps.at(-1)?.out)
      )
        err(`İzlemenin son çıktısı bölümün çıktısından farklı: ${meta.id}`);
      if (!t.steps.length) err(`Adım adım izlemede adım yok: ${meta.id}`);
      for (const st of t.steps) {
        if (!st.note) err(`İzleme adımında açıklama yok: ${meta.id}`);
        if (st.line !== null && (st.line < 1 || st.line > t.code.length))
          err(`İzleme adımı kodun dışında: ${meta.id} satır ${st.line}`);
        for (const k of Object.keys(st.vars))
          if (!t.vars.includes(k))
            err(`İzlemede tanımsız değişken: ${meta.id}: ${k}`);
      }
    }
    if (!asm && !l.sources.every((s) => /^https:\/\//.test(s.url)))
      err(`Kaynak bağlantısı geçersiz: ${meta.id}`);
    if (l.demo) {
      const d = api.demoSteps(l.demo);
      if (d.error)
        err(`Hazır örnek çalışmıyor: ${meta.id}: ${d.error.message}`);
      if (l.demo.notes.length !== d.steps.length)
        err(`Hazır örnekte adım açıklaması eksik/fazla: ${meta.id}`);
      for (const [k, v] of Object.entries(l.demo.expect)) {
        const i = l.demo.show.indexOf(k);
        if (i < 0 || d.steps.at(-1)?.values[i] !== v)
          err(`Geçersiz örnek sonucu ${meta.id}: ${k}`);
      }
    }
    checkSuffixes(meta.id, JSON.stringify({ ...l, exercises: undefined }));
    const levels = l.exercises.map((g) => g.make(0).level).join(",");
    if (levels !== "Kolay,Orta,Zor")
      err(`Üç ana alıştırma (Kolay, Orta, Zor) yok: ${meta.id}`);
    for (const g of l.exercises) {
      const where = `${meta.id}/${g.id}`;
      if (!(g.version >= 1)) err(`Üreteç sürümü yok: ${where}`);
      if (g.families.length < 2) err(`Tek kurgu ailesi: ${where}`);
      else if (g.families.length < 3)
        warnings.push(`Üçten az kurgu ailesi (${g.families.length}): ${where}`);
      for (let seed = 0; seed < seeds; seed++) {
        const e = g.make(seed);
        checkSuffixes(where, JSON.stringify(e));
        if (e.id !== g.id || e.seed !== seed)
          err(`Üreteç kimliği/tohumu tutarsız: ${where}`);
        if (!e.hints.length || !e.solution.length)
          err(`İpucu veya çözüm yok: ${where}`);
        const code = e.kind === "write" || !asm ? [] : e.code;
        const bad = code.length && !e.badCode ? api.check(code) : null;
        if (bad)
          err(
            `${bad.kind === "not8086" ? "8086'da olmayan biçim" : "Geçersiz örnek kod"}: ${where} tohum ${seed}: ${bad.message}`,
          );
        if (e.kind === "choice") {
          for (const q of e.questions)
            if (!q.options.includes(q.answer))
              err(`Cevap seçeneklerde yok: ${where} tohum ${seed}`);
          const right = Object.fromEntries(
            e.questions.map((q) => [q.id, q.answer]),
          );
          if (api.checkChoice(e, right).status !== "ok")
            err(`Doğru seçim kabul edilmiyor: ${where} tohum ${seed}`);
        }
        if (e.kind === "predict") {
          const right = Object.fromEntries(
            e.fields.map((f) => [f.key, api.answerText(f)]),
          );
          if (api.checkPredict(e, right).status !== "ok")
            err(`Geçersiz cevap: ${where} tohum ${seed}`);
          // Kod yürütülebiliyorsa cevaplar denetleyicinin sonucuyla bağımsız karşılaştırılır.
          if (asm && e.code.length && !e.badCode) {
            const res = api.run(e.code, e.init ?? {});
            for (const f of e.fields) {
              let v;
              try {
                v = api.read(res.state, f.key);
              } catch {
                continue;
              }
              const want =
                f.format === "signed"
                  ? api.toSigned(v, /^[A-D][HL]$/.test(f.key) ? 8 : 16)
                  : v;
              if (res.error || want !== f.answer)
                err(`Geçersiz cevap: ${where} tohum ${seed} ${f.key}`);
            }
          }
        }
        if (e.kind === "output") {
          if (!e.expected.length)
            err(`Beklenen çıktı yok: ${where} tohum ${seed}`);
          if (api.checkOutput(e, e.expected.join("\n")).status !== "ok")
            err(`Beklenen çıktı kabul edilmiyor: ${where} tohum ${seed}`);
          for (const t of e.traps ?? [])
            if (api.checkOutput(e, t.output.join("\n")).status === "ok")
              err(`Tuzak çıktı doğru kabul ediliyor: ${where} tohum ${seed}`);
        }
        if (e.kind === "rows") {
          if (e.answer.some((i) => !(i >= 0 && i < e.tablo.satirlar.length)))
            err(`Satır cevabı tablonun dışında: ${where} tohum ${seed}`);
          if (api.checkRows(e, e.answer, !e.answer.length).status !== "ok")
            err(`Doğru satırlar kabul edilmiyor: ${where} tohum ${seed}`);
        }
        if (e.kind === "fill") {
          const blanks = e.code.join("\n").split("___").length - 1;
          if (blanks !== e.accept.length || blanks !== e.answer.length)
            err(`Boşluk sayısı tutarsız: ${where} tohum ${seed}`);
          if (api.checkFill(e, e.answer).status !== "ok")
            err(`Örnek cevap kabul edilmiyor: ${where} tohum ${seed}`);
          for (const t of e.traps ?? [])
            for (const v of t.values)
              if (
                e.accept[t.blank]?.some(
                  (a) =>
                    (e.sql ? api.normalizeSql : api.normalizeCode)(a) ===
                    (e.sql ? api.normalizeSql : api.normalizeCode)(v),
                )
              )
                err(
                  `Tuzak cevap doğru listesinde: ${where} tohum ${seed}: ${v}`,
                );
        }
        if (e.kind === "predict")
          for (const t of e.traps ?? [])
            if (
              e.fields.every((f) =>
                f.key in t.values ? t.values[f.key] === f.answer : true,
              ) &&
              Object.keys(t.values).length
            )
              err(`Tuzak değeri doğru cevapla aynı: ${where} tohum ${seed}`);
        if (e.kind === "write") {
          const v = api.checkWrite(e, e.answer);
          if (v.status !== "ok")
            err(
              `Örnek çözüm denetimden geçmiyor: ${where} tohum ${seed}: ${v.message}`,
            );
          const nb = api.check(e.answer);
          if (nb?.kind === "not8086")
            err(`8086'da olmayan biçim: ${where}: ${nb.message}`);
        }
      }
    }
  }
  errors.push(...suffixErrors);
  for (const id of byLesson.keys())
    if (!catalog.some((m) => m.id === id))
      err(`Müfredatta olup uygulamada olmayan ders: ${id}`);
  return { errors, warnings };
}

/**
 * Bitirme projelerini denetler (0.6C.12): müfredatla eşleşme, ders bağlantıları, metinlerde
 * Türkçe ek kuralı, örnek çözümün tam değerlendirmeden geçmesi, başlangıç kodunun geçmemesi.
 * `projects`: [{ meta, content }]; `docProjects`: müfredattaki `projeler`;
 * `api`: { evaluate, check, ek }; `lessonIds`: uygulamadaki ders kimlikleri.
 */
export function checkProjects(projects, docProjects, lessonIds, api) {
  const errors = [];
  const err = (m) => errors.push(m);
  const byId = new Map(docProjects.map((p) => [p.id, p]));
  for (const { meta, content } of projects) {
    const where = meta.id;
    const doc = byId.get(meta.id);
    if (!doc) err(`Müfredatta olmayan proje: ${where}`);
    else {
      if (doc.baslik !== meta.title)
        err(`Proje başlığı müfredattan farklı: ${where}`);
      if (doc.duzey !== meta.level)
        err(`Proje düzeyi müfredattan farklı: ${where}`);
    }
    if (
      !content ||
      content.id !== meta.id ||
      content.version !== meta.version
    ) {
      err(`Proje içeriği katalogla uyuşmuyor: ${where}`);
      continue;
    }
    for (const l of [...meta.prerequisites, ...content.related])
      if (!lessonIds.has(l.lessonId))
        err(`Kırık ders bağlantısı ${where} → ${l.lessonId}`);
    const h = content.help;
    const texts = [
      content.scenario,
      ...content.problem,
      ...content.goals,
      ...content.allowed,
      content.finish,
      ...content.io.inputs,
      ...content.io.outputs,
      ...content.requirements.map((r) => r.text),
      ...content.milestones.map((m) => m.text),
      h.hint,
      ...h.concept,
      h.lessonsNote,
      ...h.algorithm,
      ...h.explained.map((e) => e.text),
    ];
    if (api.ek)
      for (const t of texts)
        for (const m of t.matchAll(
          /(?<![\w.])([+−-]?\d+|[A-Z]{1,4})'([a-zçğıöşü]+)/g,
        )) {
          const [whole, base, tail] = m;
          if (!/^[aeıioöuüyndt]/.test(tail)) continue;
          const ok = ["i", "in", "e", "de", "den", "dir"].some((k) =>
            tail.startsWith(api.ek(base, k).split("'")[1]),
          );
          if (!ok) err(`Türkçe ek okunuşa uymuyor: ${where}: "${whole}"`);
        }
    if (h.explained.some((e) => e.line < 1 || e.line > h.solution.length))
      err(`Açıklama satırı örnek çözümün dışında: ${where}`);
    if (!content.sources.length) err(`Kaynak yok: ${where}`);
    // C++ projelerinde otomatik değerlendirme yoktur; örnek çözüm cpplab-sinama
    // kutuphane komutunda gerçek derleyiciyle ve kenar durumlarla sınanır.
    // SQL projelerinin çözümleri sql-dogrula.mjs --ders proje ile yürütülür.
    if (content.language !== "asm8086") continue;
    const nb = api.check(h.solution);
    if (nb) err(`Örnek çözüm denetimden geçmiyor: ${where}: ${nb.message}`);
    const full = api.evaluate(content, h.solution.join("\n"), "full", 1);
    if (full.status !== "passed")
      err(
        `Örnek çözüm tam değerlendirmeden geçmiyor: ${where}: ${full.message}`,
      );
    if (
      api.evaluate(content, content.starter.join("\n"), "full", 2).status ===
      "passed"
    )
      err(`Başlangıç kodu projeyi geçiyor: ${where}`);
  }
  // Git görevleri de laboratuvardadır; tests/unit/git.test.mjs çözümlerini yürütür.
  // Web projeleri laboratuvardadır; web-dogrula.mjs başlangıç ve çözümlerini gerçek tarayıcıda ölçer.
  for (const [id, d] of byId)
    if (
      d.durum !== "planlandi" &&
      !/^(web|git)\./.test(id) &&
      !projects.some((p) => p.meta.id === id)
    )
      err(`Müfredatta olup uygulamada olmayan proje: ${id}`);
  return { errors };
}

export async function checkAll() {
  const status = readJson("egitim/EGITIM_DURUMU.json");
  const sources = readJson("egitim/kaynaklar.json");
  const errors = [];
  const warnings = [];
  const topics = [];
  const combined = [];
  for (const [lang, info] of Object.entries(status.diller)) {
    const r = checkCurriculum(readJson(info.mufredat), status, sources);
    errors.push(...r.errors.map((e) => `[${lang}] ${e}`));
    warnings.push(...r.warnings.map((w) => `[${lang}] ${w}`));
    topics.push(...r.topics);
    combined.push(...r.combined);
  }
  const url = (p) =>
    pathToFileURL(join(ROOT, "apps/desktop/src/lessons", p)).href;
  const { CATALOG } = await import(url("catalog.ts"));
  const api = {
    ...(await import(url("types.ts"))),
    ...(await import(url("sim8086.ts"))),
    ek: (await import(url("asm8086/common.ts"))).ek,
  };
  const contents = new Map();
  for (const m of CATALOG) contents.set(m.id, await m.load().catch(() => null));
  const l = checkLessons(CATALOG, contents, [...topics, ...combined], api);
  errors.push(...l.errors);
  warnings.push(...l.warnings);
  // Bitirme projeleri (0.6C.12).
  const purl = (p) =>
    pathToFileURL(join(ROOT, "apps/desktop/src/projects", p)).href;
  const { PROJECTS, loadProject } = await import(purl("catalog.ts"));
  const { evaluate } = await import(purl("evaluate.ts"));
  const projects = [];
  for (const meta of PROJECTS)
    projects.push({
      meta,
      content: await loadProject(meta.id).catch(() => null),
    });
  const docProjects = Object.values(status.diller).flatMap(
    (info) => readJson(info.mufredat).projeler ?? [],
  );
  const pr = checkProjects(
    projects,
    docProjects,
    new Set(CATALOG.map((m) => m.id)),
    { evaluate, check: api.check, ek: api.ek },
  );
  errors.push(...pr.errors);
  for (const m of CATALOG) {
    const t = topics.find((x) => x.uygulamaDersi === m.id);
    const st = t && status.diller[t.id.split(".")[0]].konular[t.id];
    if (st?.asama === "planlandi")
      errors.push(`Ders var ama üretim durumu "planlandı": ${t.id}`);
  }
  const pendingReview = topics.filter(
    (t) =>
      status.diller[t.id.split(".")[0]].konular[t.id]?.teknikDogrulama !==
      "dogrulandi",
  ).length;
  // Dizin (0.8.7): pratik, yanlışlar, sözlük ve arama bu özetle çalışır; derslerden geri kalamaz.
  const { DIZIN_YOLU, dizinMetni, dizinUret, HARITA_YOLU, haritaMetni } =
    await import("./dizin.mjs");
  const dizin = readFileSync(DIZIN_YOLU, "utf8").replace(/\r\n/g, "\n");
  if (dizin !== dizinMetni(await dizinUret()))
    errors.push(
      "Eğitim dizini derslerden farklı: node tools/egitim/dizin.mjs çalıştırılmalı",
    );
  // Öğrenme haritasının bağları (0.9.0) müfredatla aynı kalmalı.
  if (
    readFileSync(HARITA_YOLU, "utf8").replace(/\r\n/g, "\n") !== haritaMetni()
  )
    errors.push(
      "Öğrenme haritası müfredattan farklı: node tools/egitim/dizin.mjs çalıştırılmalı",
    );
  // Müfredat konusu olmayan dersler (birleşik pekiştirme) ders sayısını konu sayısından büyük yapar.
  const konuDersleri = new Set(topics.map((t) => t.uygulamaDersi));
  return {
    errors,
    warnings,
    lessons: CATALOG.length,
    extraLessons: CATALOG.filter((m) => !konuDersleri.has(m.id)).length,
    topics: topics.length,
    projects: projects.length,
    pendingReview,
  };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const r = await checkAll();
  console.log(
    `Ders: ${r.lessons} (${r.extraLessons} birleşik pekiştirme) · konu: ${r.topics} · proje: ${r.projects} · hata: ${r.errors.length} · uyarı: ${r.warnings.length} · insan incelemesi bekleyen konu: ${r.pendingReview}`,
  );
  for (const e of r.errors) console.log(`HATA  ${e}`);
  for (const w of r.warnings) console.log(`UYARI ${w}`);
  process.exitCode = r.errors.length ? 1 : 0;
}
