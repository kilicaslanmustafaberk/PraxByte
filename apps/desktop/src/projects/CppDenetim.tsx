import { useEffect, useMemo, useRef, useState } from "react";
import { CppServisi } from "../cpplab/api.ts";
import { type Draft, loadWorkspace, type SessionKey } from "../profile/api";
import { openProject, recordProject, saveProject } from "./api";
import {
  type CppCaseResult,
  CppDegerlendirici,
  type CppEvalReport,
} from "./cpp/degerlendir.ts";
import { CPP_DEGERLENDIRME, type Senaryo } from "./cpp/senaryolar.ts";
import { type EvalMode, type ProjectContent, summarize } from "./types.ts";

/**
 * 0.7.7C: C++ bitirme projesinin denetim bölümü. Üründe öğrenci kodu kapalıyken yalnız açık
 * durumları ve öğrencinin kendi denetim listesini gösterir; değerlendirme düğmesi çıkmaz.
 * Rust `kullaniciKodu` izni verirse seçilen çalışma dosyası senaryolarla çalıştırılır.
 */

interface Kayit {
  surum: 1;
  kip: string;
  durum?: string;
  gecen?: number;
  toplam?: number;
  gereksinim?: { id: string; passed: boolean }[];
  zaman?: string;
  /** Öğrencinin kendi kodunda denetlediğini işaretlediği gereksinimler. */
  denetlenen: string[];
  revision: number;
}

function oku(metin: string | null | undefined): Kayit | null {
  try {
    const k = metin ? (JSON.parse(metin) as Kayit) : null;
    return k && Array.isArray(k.denetlenen) ? k : null;
  } catch {
    return null;
  }
}

export function CppDenetim({
  content,
  session,
}: {
  content: ProjectContent;
  session: SessionKey | null;
}) {
  const tanim = CPP_DEGERLENDIRME[content.id];
  const servis = useMemo(() => new CppServisi(), []);
  const yonetici = useMemo(() => new CppDegerlendirici(), []);
  const [izin, setIzin] = useState(false);
  const [dosyalar, setDosyalar] = useState<Draft[]>([]);
  const [secili, setSecili] = useState("");
  const [kayit, setKayit] = useState<Kayit | null>(null);
  const [hata, setHata] = useState("");
  const [suren, setSuren] = useState<[number, number] | null>(null);
  const [rapor, setRapor] = useState<CppEvalReport | null>(null);
  const sira = useRef<Promise<unknown>>(Promise.resolve());
  const canli = useRef(true);
  /** Rust'ta süren isteğin numarası; Durdur bunu iptal eder. */
  const etkin = useRef<number | null>(null);

  useEffect(() => {
    canli.current = true;
    servis.durum().then(
      (d) => canli.current && setIzin(d.hazir && d.kullaniciKodu),
      () => {},
    );
    if (session) {
      openProject(session, content.id).then(
        (w) => canli.current && setKayit(oku(w?.lastEval)),
        () => canli.current && setHata("Denetim kaydı okunamadı."),
      );
    }
    return () => {
      canli.current = false;
      yonetici.cancel();
      void servis.kapat().catch(() => {});
    };
  }, [servis, yonetici, session, content.id]);

  useEffect(() => {
    if (!izin || !session) return;
    loadWorkspace(session).then(
      (w) => {
        if (!canli.current) return;
        const d = w.drafts.filter((x) => x.id.startsWith("cpp-"));
        setDosyalar(d);
        setSecili((s) => s || d[0]?.id || "");
      },
      () => canli.current && setHata("Çalışma dosyaları okunamadı."),
    );
  }, [izin, session]);

  if (!tanim) return null;

  /** Kayıtlar sırayla yazılır; hızlı işaretlemede biri diğerinin üzerine yazmaz. */
  const yaz = (
    degis: (k: Kayit | null) => Omit<Kayit, "revision">,
    kod?: string,
  ) => {
    if (!session) return;
    sira.current = sira.current.then(async () => {
      try {
        let w = await openProject(session, content.id);
        let onceki = oku(w?.lastEval);
        const metin = kod ?? w?.code ?? content.starter.join("\n");
        if (!w || w.code !== metin) {
          // Kod değiştiyse "kodunu oku" ölçütleri yeniden denetlenmeli.
          if (onceki)
            onceki = {
              ...onceki,
              denetlenen: onceki.denetlenen.filter(
                (id) => !tanim.insan.some((i) => i.gereksinim === id),
              ),
            };
          await saveProject(
            session,
            content.id,
            content.version,
            w?.revision ?? 0,
            metin,
          );
          w = await openProject(session, content.id);
        }
        if (!w) throw new Error("kayıt yok");
        const yeni: Kayit = { ...degis(onceki), revision: w.revision };
        const tamam =
          yeni.kip === "full" &&
          yeni.durum === "passed" &&
          tanim.insan.every((i) => yeni.denetlenen.includes(i.gereksinim));
        await recordProject(
          session,
          content.id,
          JSON.stringify(yeni),
          tamam,
          null,
        );
        if (canli.current) {
          setKayit(yeni);
          setHata("");
        }
      } catch {
        if (canli.current) setHata("Denetim kaydı yazılamadı. Yeniden dene.");
      }
    });
  };

  const isaretle = (id: string, acik: boolean) =>
    yaz((k) => ({
      ...(k ?? { surum: 1, kip: "kendi" }),
      denetlenen: acik
        ? [...new Set([...(k?.denetlenen ?? []), id])]
        : (k?.denetlenen ?? []).filter((x) => x !== id),
    }));

  const degerlendir = async (kip: EvalMode) => {
    if (!session || suren) return;
    setHata("");
    setRapor(null);
    setSuren([0, 0]);
    try {
      // Laboratuvarda sonradan kaydedilmiş sürüm alınır; derlenen metin kaydedilen metindir.
      const w = await loadWorkspace(session);
      const d = w.drafts.find((x) => x.id === secili);
      if (!d) throw { mesaj: "Seçilen çalışma dosyası bulunamadı." };
      if (servis.oturum === null)
        await servis.ac(session, (o) => {
          etkin.current = o.tur === "bitti" ? null : o.istek;
        });
      const r = await yonetici.run(
        content.id,
        tanim,
        {
          derle: () => servis.dosyaDerle(d.id, w.revision),
          calistir: (g) => servis.calistir(g),
          iptal: () => {
            if (etkin.current !== null)
              void servis.iptal(etkin.current).catch(() => {});
          },
        },
        kip,
        (b, t) => canli.current && setSuren([b, t]),
      );
      if (!canli.current) return;
      setRapor(r);
      if (kip === "full" && (r.status === "passed" || r.status === "failed"))
        yaz(
          (k) => ({
            ...summarize({ ...r, cases: [] }),
            surum: 1,
            denetlenen: k?.denetlenen ?? [],
          }),
          d.code ?? "",
        );
    } catch (e) {
      const m = e && typeof e === "object" && "mesaj" in e ? e.mesaj : null;
      if (canli.current)
        setHata(m ? String(m) : "Değerlendirme yapılamadı. Yeniden dene.");
    } finally {
      if (canli.current) setSuren(null);
    }
  };
  const acik = tanim.senaryolar.filter((s) => !s.gizli);
  const insan = new Map(tanim.insan.map((i) => [i.gereksinim, i.neden]));
  const sonuc = new Map(
    (rapor?.requirements ?? kayit?.gereksinim ?? []).map((r) => [
      r.id,
      r.passed,
    ]),
  );

  return (
    <section className="pb-card-section pb-cpp-denetim">
      <h2>Programını denetle</h2>
      {izin ? (
        <>
          <p>
            Çalışma dosyan {tanim.senaryolar.length} durumla denenir. Sonuç
            yalnız denenen durumları anlatır; “kodunu oku” yazan ölçütleri sen
            denetlersin.
          </p>
          <div className="pb-cpp-project-actions">
            <label>
              Çalışma dosyası{" "}
              <select
                className="pb-input"
                value={secili}
                disabled={!!suren}
                onChange={(e) => setSecili(e.target.value)}
              >
                {dosyalar.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.id.slice(4)}.cpp
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              className="pb-button"
              disabled={!secili || !!suren}
              onClick={() => void degerlendir("examples")}
            >
              Açık durumları dene
            </button>
            <button
              type="button"
              className="pb-button pb-button-primary"
              disabled={!secili || !!suren}
              onClick={() => void degerlendir("full")}
            >
              Tümünü değerlendir
            </button>
            {suren && (
              <button
                type="button"
                className="pb-button"
                onClick={() => yonetici.cancel()}
              >
                Durdur
              </button>
            )}
          </div>
          {!dosyalar.length && (
            <p className="pb-project-sub">
              Henüz C++ çalışma dosyan yok. Laboratuvarda bir dosya oluştur.
            </p>
          )}
          <output className="pb-project-sub">
            {suren
              ? suren[1]
                ? `Deneniyor: ${suren[0]}/${suren[1]}`
                : "Derleniyor…"
              : (rapor?.message ??
                (kayit?.toplam
                  ? `Son değerlendirme: ${kayit.gecen}/${kayit.toplam} durum doğru.`
                  : ""))}
          </output>
          {rapor?.problems.map((p) => (
            <p key={`${p.line}-${p.message}`} className="pb-project-sub">
              {p.line}. satır: {p.message}
            </p>
          ))}
          {rapor && <Sonuclar cases={rapor.cases} />}
        </>
      ) : (
        <p>
          Kendi programların şimdilik uygulamada çalıştırılmadığı için bu bölüm
          sonuç üretmez. Aşağıdaki durumları kâğıt üzerinde ya da kendi
          derleyicinle dene, ardından gereksinimleri kodunda denetleyip
          işaretle.
        </p>
      )}
      <h3>Denenecek durumlar</h3>
      {acik.map((s) => (
        <Durum key={s.id} s={s} />
      ))}
      <h3>Kendi denetim listem</h3>
      <p className="pb-project-sub">
        İşaretler profiline kaydedilir. İşaret senin değerlendirmendir;
        programın doğrulandığı anlamına gelmez.
      </p>
      <ul className="pb-cpp-denetim-liste">
        {content.requirements.map((r) => (
          <li key={r.id}>
            <label>
              <input
                type="checkbox"
                disabled={!session}
                checked={kayit?.denetlenen.includes(r.id) ?? false}
                onChange={(e) => isaretle(r.id, e.target.checked)}
              />
              <span>
                {r.text}
                {insan.has(r.id) && (
                  <em>
                    {izin && sonuc.get(r.id) ? "Çıktı doğru. " : ""}
                    Kodunu oku: {insan.get(r.id)}
                  </em>
                )}
                {izin && !insan.has(r.id) && sonuc.has(r.id) && (
                  <em>
                    {sonuc.get(r.id)
                      ? "Denenen durumlarda doğru."
                      : "Denenen durumlarda hatalı."}
                  </em>
                )}
              </span>
            </label>
          </li>
        ))}
      </ul>
      {hata && (
        <p className="pb-cpp-denetim-hata" role="alert">
          {hata}
        </p>
      )}
    </section>
  );
}

/** İpuçları tek tek açılır; çözüm göstermez. */
function Ipuclari({ liste }: { liste: string[] }) {
  const [n, setN] = useState(0);
  return (
    <>
      {liste.slice(0, n).map((i) => (
        <p key={i} className="pb-cpp-ipucu">
          {i}
        </p>
      ))}
      {n < liste.length && (
        <button type="button" className="pb-link" onClick={() => setN(n + 1)}>
          {n ? "Bir ipucu daha" : "İpucu göster"}
        </button>
      )}
    </>
  );
}

function Durum({ s }: { s: Senaryo }) {
  return (
    <details className="pb-project-help">
      <summary>{s.baslik}</summary>
      <div className="pb-cpp-durum">
        <div>
          <p className="pb-project-sub">Girdi</p>
          <pre>{s.girdi || "(boş)"}</pre>
        </div>
        <div>
          <p className="pb-project-sub">
            Beklenen çıktı · çıkış kodu {s.cikis}
          </p>
          <pre>{s.cikti ?? "(açıklayıcı bir ileti)"}</pre>
        </div>
      </div>
      <Ipuclari liste={s.ipuclari} />
    </details>
  );
}

function Sonuclar({ cases }: { cases: CppCaseResult[] }) {
  return (
    <ul className="pb-cpp-sonuc">
      {cases.map((c) => (
        <li key={c.id} data-gecti={c.passed}>
          <strong>
            {c.passed ? "✓ Geçti" : "✗ Kaldı"} · {c.title}
          </strong>
          {!c.passed && (
            <>
              <p>{c.failures[0]?.message}</p>
              {c.fark && (
                <dl>
                  <dt>Beklenen</dt>
                  <dd>
                    <code>{c.fark.beklenen ?? "(satır yok)"}</code>
                  </dd>
                  <dt>Programının yazdığı</dt>
                  <dd>
                    <code>{c.fark.gercek ?? "(satır yok)"}</code>
                  </dd>
                </dl>
              )}
              <Ipuclari liste={c.ipuclari} />
            </>
          )}
        </li>
      ))}
    </ul>
  );
}
