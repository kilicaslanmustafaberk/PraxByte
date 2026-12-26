import { useEffect, useMemo, useRef, useState } from "react";
import { CppServisi } from "../cpplab/api.ts";
import { cev } from "../dil";
import { yeniLabDosyasi } from "../lab/yeniDosya.ts";
import { type Draft, loadWorkspace, type SessionKey } from "../profile/api";
import { openProject, recordProject, saveProject } from "./api";
import {
  type CppCaseResult,
  CppDegerlendirici,
  type CppEvalReport,
  type KalmaTuru,
} from "./cpp/degerlendir.ts";
import type { SatirFarki } from "./cpp/karsilastir.ts";
import { CPP_DEGERLENDIRME, type Senaryo } from "./cpp/senaryolar.ts";
import { type EvalMode, type ProjectContent, summarize } from "./types.ts";

const DURUM_ADI: Record<string, string> = {
  passed: cev("Hepsi doğru"),
  failed: cev("Bazı durumlar kaldı"),
  error: cev("Derlenmedi"),
  timeout: cev("Süre aşıldı"),
  limit: cev("Derleme sınırı aşıldı"),
  cancelled: cev("Durduruldu"),
};
const TUR_ADI: Record<KalmaTuru, string> = {
  cikti: cev("Çıktı farklı"),
  kod: cev("Çıkış kodu farklı"),
  calisma: cev("Çalışma hatası"),
  sure: cev("Süre aşıldı"),
  sinir: cev("Sınır aşıldı"),
};

/** Proje için son seçilen çalışma dosyası; yalnız kolaylık içindir. */
const dosyaAnahtari = (session: SessionKey, proje: string) =>
  `praxbyte.cpp-proje-dosya.${session.profileId}.${proje}`;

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
  onLab,
}: {
  content: ProjectContent;
  session: SessionKey | null;
  /** Laboratuvarı bu çalışma dosyasıyla açar. */
  onLab: (dosya: string) => void;
}) {
  const tanim = CPP_DEGERLENDIRME[content.id];
  const servis = useMemo(() => new CppServisi(), []);
  const yonetici = useMemo(() => new CppDegerlendirici(), []);
  const [paketSorunu, setPaketSorunu] = useState("");
  const [izin, setIzin] = useState(false);
  const [dosyalar, setDosyalar] = useState<Draft[]>([]);
  const [secili, setSecili] = useState("");
  const [kayitKodu, setKayitKodu] = useState<string | null>(null);
  const [kayit, setKayit] = useState<Kayit | null>(null);
  const [hata, setHata] = useState("");
  const [durduruldu, setDurduruldu] = useState(false);
  const [suren, setSuren] = useState<[number, number] | null>(null);
  const [rapor, setRapor] = useState<CppEvalReport | null>(null);
  const [aktariyor, setAktariyor] = useState(false);
  const sira = useRef<Promise<unknown>>(Promise.resolve());
  const canli = useRef(true);
  /** Rust'ta süren isteğin numarası; Durdur bunu iptal eder. */
  const durdu = useRef(false);
  const etkin = useRef<number | null>(null);

  useEffect(() => {
    canli.current = true;
    servis.durum().then(
      (d) => {
        if (!canli.current) return;
        setIzin(d.kullaniciKodu && !d.ogrenciHata);
        setPaketSorunu(d.ogrenciHata?.mesaj ?? "");
      },
      () => {
        if (canli.current) {
          setIzin(false);
          setPaketSorunu(cev("Dil paketi durumu okunamadı."));
        }
      },
    );
    if (session) {
      openProject(session, content.id).then(
        (w) => {
          if (canli.current) {
            setKayitKodu(w?.code ?? null);
            setKayit(oku(w?.lastEval));
          }
        },
        () => canli.current && setHata(cev("Denetim kaydı okunamadı.")),
      );
    }
    return () => {
      canli.current = false;
      durdu.current = true;
      yonetici.cancel();
      void servis.kapat().catch(() => {});
    };
  }, [servis, yonetici, session, content.id]);

  useEffect(() => {
    if (!session) return;
    loadWorkspace(session).then(
      (w) => {
        if (!canli.current) return;
        const d = w.drafts.filter((x) => x.id.startsWith("cpp-"));
        setDosyalar(d);
        const son = localStorage.getItem(dosyaAnahtari(session, content.id));
        setSecili(
          (s) => s || d.find((x) => x.id === son)?.id || d[0]?.id || "",
        );
      },
      () => canli.current && setHata(cev("Çalışma dosyaları okunamadı.")),
    );
  }, [session, content.id]);

  if (!tanim) return null;

  const sec = (id: string) => {
    setSecili(id);
    setDurduruldu(false);
    // Önceki dosyanın sonucu yeni seçilen dosyanınmış gibi görünmesin.
    setRapor(null);
    if (!session) return;
    try {
      localStorage.setItem(dosyaAnahtari(session, content.id), id);
    } catch {
      // Depolama kapalıysa seçim yalnız bu açılışta geçerlidir.
    }
  };

  /** İskeleti her zaman yeni bir dosyaya yazar; var olan dosyanın üzerine yazmaz. */
  const iskeletiAktar = async () => {
    if (!session || aktariyor) return;
    setAktariyor(true);
    setHata("");
    try {
      const id = await yeniLabDosyasi(
        session,
        "cpp",
        content.id.split(".").at(-1) ?? "",
        `${content.starter.join("\n")}\n`,
      );
      if (id === "dolu" || id === "uzun") {
        setHata(cev("Profil başına en fazla 64 C++ dosyası saklanabilir."));
        return;
      }
      sec(id);
      onLab(id);
    } catch {
      if (canli.current) setHata(cev("İskelet aktarılamadı. Yeniden dene."));
    } finally {
      if (canli.current) setAktariyor(false);
    }
  };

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
          setKayitKodu(metin);
          setKayit(yeni);
          setHata("");
        }
      } catch {
        if (canli.current)
          setHata(cev("Denetim kaydı yazılamadı. Yeniden dene."));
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
    durdu.current = false;
    setDurduruldu(false);
    setSuren([0, 0]);
    try {
      // Laboratuvarda sonradan kaydedilmiş sürüm alınır; derlenen metin kaydedilen metindir.
      const w = await loadWorkspace(session);
      if (durdu.current) return;
      const d = w.drafts.find((x) => x.id === secili);
      if (!d) throw { mesaj: cev("Seçilen çalışma dosyası bulunamadı.") };
      if (servis.oturum === null)
        await servis.ac(session, (o) => {
          etkin.current = o.tur === "bitti" ? null : o.istek;
          if (durdu.current && etkin.current !== null)
            void servis.iptal(etkin.current).catch(() => {});
        });
      if (durdu.current) return;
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
        setHata(m ? String(m) : cev("Değerlendirme yapılamadı. Yeniden dene."));
    } finally {
      if (canli.current) {
        if (durdu.current) {
          setHata("");
          setDurduruldu(true);
          setRapor(null);
        }
        setSuren(null);
      }
    }
  };
  const acik = tanim.senaryolar.filter((s) => !s.gizli);
  const insan = new Map(tanim.insan.map((i) => [i.gereksinim, i.neden]));
  // Kayıtlı kanıt yalnız aynı kaynak metni için geçerli.
  const guncel =
    !suren &&
    !durduruldu &&
    kayitKodu !== null &&
    dosyalar.find((d) => d.id === secili)?.code === kayitKodu
      ? kayit
      : null;
  const sonuc = new Map(
    (rapor?.requirements ?? guncel?.gereksinim ?? []).map((r) => [
      r.id,
      r.passed,
    ]),
  );

  return (
    <section className="pb-card-section pb-cpp-denetim">
      <h2>{cev("Programını denetle")}</h2>
      <div className="pb-cpp-project-actions">
        <button
          type="button"
          className="pb-button"
          disabled={!session || aktariyor || !!suren}
          onClick={() => void iskeletiAktar()}
        >
          {cev("İskeletle yeni dosya aç")}
        </button>
        {secili && (
          <button
            type="button"
            className="pb-button"
            disabled={!!suren}
            onClick={() => onLab(secili)}
          >
            {secili.slice(4)}
            {cev(".cpp dosyasını düzenle")}
          </button>
        )}
      </div>
      {izin ? (
        <>
          <p>
            {cev("Çalışma dosyan")} {tanim.senaryolar.length}{" "}
            {cev(
              "durumla denenir. Sonuç yalnız denenen durumları anlatır; “kodunu oku” yazan ölçütleri sen denetlersin.",
            )}
          </p>
          <div className="pb-cpp-project-actions">
            <label>
              {cev("Çalışma dosyası")}{" "}
              <select
                className="pb-input"
                value={secili}
                disabled={!!suren}
                onChange={(e) => sec(e.target.value)}
              >
                {dosyalar.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.id.slice(4)}
                    {".cpp"}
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
              {cev("Açık durumları dene")}
            </button>
            <button
              type="button"
              className="pb-button pb-button-primary"
              disabled={!secili || !!suren}
              onClick={() => void degerlendir("full")}
            >
              {cev("Tümünü değerlendir")}
            </button>
            {suren && (
              <button
                type="button"
                className="pb-button"
                onClick={() => {
                  durdu.current = true;
                  yonetici.cancel();
                }}
              >
                {cev("Durdur")}
              </button>
            )}
          </div>
          {!dosyalar.length && (
            <p className="pb-project-sub">
              {cev(
                "Henüz C++ çalışma dosyan yok. “İskeletle yeni dosya aç” düğmesiyle başlayabilirsin.",
              )}
            </p>
          )}
          {rapor && !suren && (
            <p className="pb-cpp-ozet" data-durum={rapor.status}>
              <strong>{DURUM_ADI[rapor.status] ?? rapor.status}</strong>
              {rapor.cases.length > 0 && (
                <span>
                  {rapor.passed}/{rapor.total} {cev("durum geçti")}
                </span>
              )}
            </p>
          )}
          <output className="pb-project-sub">
            {suren
              ? suren[1]
                ? cev("Deneniyor: {0}/{1}", suren[0], suren[1])
                : cev("Derleniyor…")
              : durduruldu
                ? cev("Değerlendirme durduruldu.")
                : (rapor?.message ??
                  (guncel?.toplam
                    ? cev(
                        "Son değerlendirme: {0}/{1} durum doğru.",
                        guncel.gecen,
                        guncel.toplam,
                      )
                    : ""))}
          </output>
          {!!rapor?.problems.length && (
            <ul className="pb-cpp-sorunlar">
              {rapor.problems.map((p, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: liste değişmez; aynı ileti yinelenebilir.
                <li key={i} data-tur={p.severity}>
                  <strong>
                    {p.severity === "error"
                      ? cev("Hata")
                      : p.severity === "warning"
                        ? cev("Uyarı")
                        : cev("Not")}
                    {cev(" · {0}. satır", p.line)}
                  </strong>
                  <p>{p.message}</p>
                  {p.original && <code>{p.original}</code>}
                </li>
              ))}
            </ul>
          )}
          {rapor && <Sonuclar cases={rapor.cases} />}
        </>
      ) : paketSorunu ? (
        <p>
          {cev("Otomatik değerlendirme kapalı.")} {paketSorunu}
        </p>
      ) : (
        <p>
          {cev(
            "Kendi programların şimdilik uygulamada çalıştırılmadığı için bu bölüm sonuç üretmez. Aşağıdaki durumları kâğıt üzerinde ya da kendi derleyicinle dene, ardından gereksinimleri kodunda denetleyip işaretle.",
          )}
        </p>
      )}
      <h3>{cev("Denenecek durumlar")}</h3>
      {acik.map((s) => (
        <Durum key={s.id} s={s} />
      ))}
      <h3>{cev("Kendi denetim listem")}</h3>
      <p className="pb-project-sub">
        {cev(
          "İşaretler profiline kaydedilir. İşaret senin değerlendirmendir; programın doğrulandığı anlamına gelmez.",
        )}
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
                    {izin && sonuc.get(r.id) ? cev("Çıktı doğru. ") : ""}
                    {cev("Kodunu oku:")} {insan.get(r.id)}
                  </em>
                )}
                {izin && !insan.has(r.id) && sonuc.has(r.id) && (
                  <em>
                    {sonuc.get(r.id)
                      ? cev("Denenen durumlarda doğru.")
                      : cev("Denenen durumlarda hatalı.")}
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
          {n ? cev("Bir ipucu daha") : cev("İpucu göster")}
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
          <p className="pb-project-sub">{cev("Girdi")}</p>
          <pre>{s.girdi || cev("(boş)")}</pre>
        </div>
        <div>
          <p className="pb-project-sub">
            {cev("Beklenen çıktı · çıkış kodu")} {s.cikis}
          </p>
          <pre>{s.cikti ?? cev("(açıklayıcı bir ileti)")}</pre>
        </div>
      </div>
      <Ipuclari liste={s.ipuclari} />
    </details>
  );
}

/** Farklı satır renkle birlikte “≠” işaretiyle de gösterilir. */
function Satirlar({
  satirlar,
  kesilen = 0,
}: {
  satirlar: SatirFarki[];
  kesilen?: number;
}) {
  return (
    <pre>
      {!satirlar.length && cev("(boş)")}
      {satirlar.map((s, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: satırın kimliği sırasıdır.
          key={i}
          data-farkli={s.farkli}
        >
          {s.farkli ? "≠ " : "  "}
          {s.metin}
          {"\n"}
        </span>
      ))}
      {kesilen > 0 && cev("… {0} satır daha", kesilen)}
    </pre>
  );
}

function Sonuclar({ cases }: { cases: CppCaseResult[] }) {
  return (
    <ul className="pb-cpp-sonuc">
      {cases.map((c) => (
        <li key={c.id} data-gecti={c.passed}>
          <strong>
            {c.passed ? cev("✓ Geçti") : cev("✗ Kaldı")} · {c.title}
          </strong>
          {c.tur && <span className="pb-cpp-tur">{TUR_ADI[c.tur]}</span>}
          {!c.passed && (
            <>
              <p>{c.failures[0]?.message}</p>
              {c.fark && (
                <dl>
                  <dt>{cev("Beklenen")}</dt>
                  <dd>
                    <code>{c.fark.beklenen ?? cev("(satır yok)")}</code>
                  </dd>
                  <dt>{cev("Programının yazdığı")}</dt>
                  <dd>
                    <code>{c.fark.gercek ?? cev("(satır yok)")}</code>
                  </dd>
                </dl>
              )}
              <Ipuclari liste={c.ipuclari} />
            </>
          )}
          {c.gercek && (
            <details className="pb-project-help">
              <summary>{cev("Girdi ve çıktıyı gör")}</summary>
              <div className="pb-cpp-durum pb-cpp-karsilastir">
                <div>
                  <p className="pb-project-sub">{cev("Girdi")}</p>
                  <pre>{c.girdi || cev("(boş)")}</pre>
                </div>
                <div>
                  <p className="pb-project-sub">{cev("Beklenen çıktı")}</p>
                  {c.beklenen ? (
                    <Satirlar satirlar={c.beklenen} />
                  ) : (
                    <pre>{cev("(açıklayıcı bir ileti)")}</pre>
                  )}
                </div>
                <div>
                  <p className="pb-project-sub">{cev("Programının çıktısı")}</p>
                  <Satirlar satirlar={c.gercek} kesilen={c.kesilen} />
                </div>
              </div>
            </details>
          )}
        </li>
      ))}
    </ul>
  );
}
