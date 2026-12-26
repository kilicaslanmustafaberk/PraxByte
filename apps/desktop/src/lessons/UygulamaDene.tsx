import { useEffect, useMemo, useRef, useState } from "react";
import { CppServisi } from "../cpplab/api.ts";
import {
  desteklenmeyenler,
  girdiOkumuyor,
  hedefOnerisi,
  yazimNotlari,
} from "../cpplab/yapi.ts";
import { cev, metinler } from "../dil";
import { laboratuvaraTasi } from "../jslab/tasi.ts";
import { bosAd, labKimligi } from "../lab/dosyalar.ts";
import { loadWorkspace, type SessionKey, saveDraft } from "../profile/api";
import { useProfileState } from "../profile/store";
import { createRunner } from "../projects/runner.ts";
import type { EvalReport } from "../projects/types.ts";
import { type PyKosu, pythonCalistir } from "../pylab/calistir.ts";
import { geriBildirim } from "../sqlortam/geriBildirim.ts";
import { hataAcikla } from "../sqlortam/hataAciklama.ts";
import { type Degerlendirme, hataMi, SQL_MOTORU } from "../sqlortam/motor.ts";
import { SonucTablosu } from "../sqlortam/SonucTablosu.tsx";
import { cppDene, type DenemeRaporu } from "../uygulamalar/cppDene.ts";
import { type PyCevap, pyDene } from "../uygulamalar/pyDene.ts";
import { denemeIstegi, sqlServerNedeni } from "../uygulamalar/sqlDene.ts";
import type { Uygulama } from "../uygulamalar/tip.ts";

/** Denemeye özel dosyanın son satırı: yalnız bu satırı taşıyan dosyanın üzerine yazılır. */
const DENEME_IZI = cev(
  "// PraxByte: bu dosya “Örneklerle çalıştır” için kullanılır ve her denemede yenilenir.",
);

/** Kod, öğrenci dosyalarının izlediği yolla derlenir: kayıtlı dosya olarak, yalıtılmış ortamda. */
async function denemeDosyasi(session: SessionKey, kod: string) {
  const w = await loadWorkspace(session);
  const l = w.drafts.filter((x) => x.id.startsWith("cpp-"));
  const id =
    l.find((x) => x.code?.trimEnd().endsWith(DENEME_IZI))?.id ??
    `cpp-${bosAd(
      "uygulama-denemesi",
      l.map((x) => labKimligi(x.id.slice(4).toLowerCase())),
    )}`;
  const bas = { line: 1, column: 1 };
  const revizyon = await saveDraft(session, w.revision, {
    id,
    code: `${kod.trimEnd()}\n${DENEME_IZI}\n`,
    context: {
      language: "cpp",
      view: { anchor: bas, head: bas, scrollTop: 0 },
      step: 0,
    },
  });
  return { id, revizyon };
}

const mesaj = (e: unknown, yedek: string) =>
  e && typeof e === "object" && "mesaj" in e ? String(e.mesaj) : yedek;

/** JavaScript taslağını yalıtılmış motorda, çalışmanın sınamalarıyla dener (0.9.5). */
type OnSonuc = (kod: string, gecti: boolean) => void;
export function JsDene(p: {
  u: Uygulama;
  kod: string;
  onSonuc?: OnSonuc;
  onLab?: () => void;
}) {
  const { u, kod } = p;
  const m = metinler().uygulama;
  const runner = useMemo(() => createRunner(), []);
  useEffect(() => () => runner.dispose(), [runner]);
  const [suren, setSuren] = useState(false);
  const [r, setR] = useState<{ kod: string; rapor: EvalReport } | null>(null);
  const rapor = r?.kod === kod ? r.rapor : null;
  const dene = async () => {
    setSuren(true);
    const sonuc = await runner.run(u.id, kod, "full", 20_000, {
      id: u.id,
      requirements: [],
      evaluation: { sinamalar: u.sinamalar ?? [] },
    });
    if (sonuc.status !== "cancelled") {
      setR({ kod, rapor: sonuc });
      p.onSonuc?.(kod, sonuc.status === "passed");
    }
    setSuren(false);
  };
  const kalan = rapor?.cases.filter((c) => !c.passed) ?? [];
  const sorun = rapor?.problems[0];
  return (
    <>
      <div className="pb-uyg-dugmeler">
        <button
          type="button"
          className="pb-button pb-button-primary"
          disabled={suren}
          onClick={() => void dene()}
        >
          {m.jsDenetle}
        </button>
        {suren && (
          <button
            type="button"
            className="pb-button"
            onClick={() => runner.cancel()}
          >
            {m.durdur}
          </button>
        )}
        {p.onLab && (
          <button
            type="button"
            className="pb-button"
            onClick={() => {
              laboratuvaraTasi({
                ad: u.ad,
                kod,
                html: u.sinamalar?.find((s) => s.html)?.html ?? "",
                girdi: "",
              });
              p.onLab?.();
            }}
          >
            {m.jsLab}
          </button>
        )}
      </div>
      <div role="status" className="pb-uyg-sonuc">
        {suren && <p>{m.jsCalisiyor}</p>}
        {rapor && !suren && (
          <>
            <p data-durum={rapor.status === "passed" ? "gecti" : "kaldi"}>
              <strong>
                {sorun?.line ? `${m.satirHata(sorun.line)} ` : ""}
                {sorun
                  ? sorun.message
                  : rapor.status === "passed"
                    ? m.hepsiGecti
                    : rapor.cases.length
                      ? m.gecmeyen(kalan.length)
                      : rapor.message}
              </strong>{" "}
              {sorun?.original && <code lang="en">{sorun.original}</code>}
            </p>
            {rapor.cases.length > 0 && (
              <ul>
                {rapor.cases.map((c) => (
                  <li key={c.id} data-durum={c.passed ? "gecti" : "kaldi"}>
                    <strong>{(c.passed ? m.gecti : m.gecmedi)(c.title)}</strong>
                    {c.failures.map((f) => (
                      <p key={f.message}>{f.message}</p>
                    ))}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </>
  );
}

export type KosuDili = "cpp" | "c" | "python";
/**
 * Taslağı örnek girişlerle gerçekten çalıştırır: C++ ve C yerel derleyicide, Python uygulamanın içindeki
 * yorumlayıcıda (0.9.7). C++ taslağı çalıştırılmadan da incelenir.
 */
export function KosuDene(p: {
  u: Uygulama;
  kod: string;
  dil: KosuDili;
  onSonuc?: OnSonuc;
}) {
  const { u, kod, dil } = p;
  const pyKosular = useRef(new Set<PyKosu>());
  const m = metinler().uygulama;
  const { session } = useProfileState();
  const servis = useMemo(() => new CppServisi(), []);
  const [izin, setIzin] = useState<boolean | null>(null);
  const [incelenen, setIncelenen] = useState<string | null>(null);
  const [suren, setSuren] = useState<[number, number] | null>(null);
  const [rapor, setRapor] = useState<DenemeRaporu | null>(null);
  const [hata, setHata] = useState("");
  const durdu = useRef(false);
  const etkin = useRef<number | null>(null);
  const canli = useRef(true);

  useEffect(() => {
    canli.current = true;
    const kosular = pyKosular.current;
    if (dil === "python") setIzin(true);
    else
      servis.durum().then(
        (d) => canli.current && setIzin(d.kullaniciKodu && !d.ogrenciHata),
        () => canli.current && setIzin(false),
      );
    return () => {
      canli.current = false;
      durdu.current = true;
      for (const k of kosular) k.durdur();
      if (dil !== "python") void servis.kapat().catch(() => {});
    };
  }, [servis, dil]);

  /** Bir girişi yeni bir Python işçisinde çalıştırır. Hazır satırlar bitince program girdi sonunu görür. */
  const pyCalistir = (girdi: string) =>
    new Promise<PyCevap>((coz) => {
      let cikti = "";
      const bitir = (c: PyCevap) => {
        pyKosular.current.delete(is);
        coz(c);
      };
      const k = pythonCalistir(
        {
          kod,
          ad: "calisma.py",
          girdi: girdi.split("\n"),
          moduller: {},
          dosyalar: {},
          izle: false,
        },
        (i) => {
          if (i.t === "yaz")
            for (const [tur, metin] of i.parcalar)
              cikti += tur === "log" ? metin : "";
          else if (i.t === "sor") k.yanitla(null);
          else if (i.t === "son") bitir({ sonuc: i.sonuc, cikti });
          else if (i.t === "acilmadi")
            bitir({
              sonuc: {
                bitis: "acilmadi",
                hata: null,
                degiskenler: [],
                dosyalar: {},
              },
              cikti,
            });
        },
      );
      const is: PyKosu = {
        ...k,
        durdur: () => {
          k.durdur();
          bitir(null);
        },
      };
      pyKosular.current.add(is);
    });

  const calistir = async () => {
    if (!session || suren) return;
    durdu.current = false;
    setHata("");
    setRapor(null);
    setIncelenen(kod);
    setSuren([0, 0]);
    try {
      const ilerleme = (b: number, t: number) =>
        canli.current && setSuren([b, t]);
      if (dil !== "python" && servis.oturum === null)
        await servis.ac(session, (o) => {
          etkin.current = o.tur === "bitti" ? null : o.istek;
          if (durdu.current && etkin.current !== null)
            void servis.iptal(etkin.current).catch(() => {});
        });
      const derle = async () => {
        if (dil === "c") return servis.cDerle(kod);
        const { id, revizyon } = await denemeDosyasi(session, kod);
        return servis.dosyaDerle(id, revizyon);
      };
      const r =
        dil === "python"
          ? await pyDene(u, { calistir: pyCalistir, ilerleme })
          : await cppDene(
              u,
              {
                derle,
                calistir: (g) => servis.calistir(g),
                durdu: () => durdu.current,
                ilerleme,
              },
              dil,
            );
      if (canli.current) {
        setRapor(r);
        if (r.tur !== "durduruldu")
          p.onSonuc?.(
            kod,
            r.tur === "bitti" && r.durumlar.every((x) => x.gecti),
          );
      }
    } catch (e) {
      if (canli.current && !durdu.current) setHata(mesaj(e, m.deneOlmadi));
    } finally {
      if (canli.current) setSuren(null);
    }
  };
  const durdur = () => {
    durdu.current = true;
    for (const k of pyKosular.current) k.durdur();
    if (etkin.current !== null)
      void servis.iptal(etkin.current).catch(() => {});
  };

  // Kod değişince eski sonuç yeni koda aitmiş gibi durmasın.
  const guncel = incelenen === kod;
  const r = guncel ? rapor : null;
  const kalan = r?.tur === "bitti" ? r.durumlar.filter((x) => !x.gecti) : null;
  const ilkKalan = kalan?.[0];
  const cpp = dil === "cpp";
  const oneri =
    guncel && cpp
      ? hedefOnerisi(kod, {
          dersler: u.dersler.map(([id]) => id),
          cozum: u.cozum.join("\n"),
          alternatif: u.alternatif.kod.join("\n"),
        })
      : null;
  const uyarilar = guncel && cpp ? desteklenmeyenler(kod) : [];
  const notlar = guncel && cpp ? yazimNotlari(kod) : [];
  const girdisiz =
    guncel &&
    cpp &&
    girdiOkumuyor(kod) &&
    !girdiOkumuyor(u.cozum.join("\n")) &&
    !kalan?.length;
  return (
    <>
      {izin !== null && (
        <p className="pb-lesson-summary">
          {izin ? m.cppAcik : cpp ? m.cppKapali : m.cKapali}
        </p>
      )}
      <div className="pb-uyg-dugmeler">
        {izin && session && (
          <button
            type="button"
            className="pb-button pb-button-primary"
            disabled={!!suren}
            onClick={() => void calistir()}
          >
            {m.orneklerleCalistir}
          </button>
        )}
        {cpp && (
          <button
            type="button"
            className="pb-button"
            disabled={!!suren}
            onClick={() => {
              setIncelenen(kod);
              setRapor(null);
              setHata("");
            }}
          >
            {m.incele}
          </button>
        )}
        {suren && (
          <button type="button" className="pb-button" onClick={durdur}>
            {m.durdur}
          </button>
        )}
      </div>
      <div role="status" className="pb-uyg-sonuc">
        {suren && (
          <p>{suren[1] ? m.calisiyor(suren[0] + 1, suren[1]) : m.derleniyor}</p>
        )}
        {hata && <p>{hata}</p>}
        {guncel && !suren && !hata && (
          <>
            {!r && (
              <p>
                <strong>{m.incelendi}</strong> {m.incelendiNot}
              </p>
            )}
            {r?.tur === "durduruldu" && <p>{m.durduruldu}</p>}
            {r?.tur === "derlenmedi" && (
              <p>
                <strong>
                  {r.satir
                    ? m.satirHata(r.satir)
                    : dil === "python"
                      ? m.okunamadi
                      : m.derlenmedi}
                </strong>{" "}
                {r.ileti} <code lang="en">{r.ozgun}</code>
              </p>
            )}
            {r?.tur === "bitti" && (
              <>
                <p>
                  <strong>
                    {ilkKalan ? m.kalanDurum(kalan?.length ?? 0) : m.sonucDogru}
                  </strong>{" "}
                  {ilkKalan
                    ? r.yalnizOrnek && m.yalnizOrnek
                    : m.denenenDurum(r.durumlar.length)}
                </p>
                {ilkKalan && (
                  <dl className="pb-uyg-fark">
                    <dt>{ilkKalan.ad}</dt>
                    <dd>{ilkKalan.neden}</dd>
                    <dt>{m.girdi}</dt>
                    <dd>
                      <pre>{ilkKalan.girdi || m.bos}</pre>
                    </dd>
                    <dt>{m.beklenenCikti}</dt>
                    <dd>
                      <pre>{ilkKalan.beklenen || m.bos}</pre>
                    </dd>
                    <dt>{m.seninCiktin}</dt>
                    <dd>
                      <pre>{ilkKalan.gelen.slice(0, 2000) || m.bos}</pre>
                    </dd>
                  </dl>
                )}
              </>
            )}
            <ul>
              {uyarilar.map((x) => (
                <li key={`${x.satir}${x.baslik}`} data-durum="kaldi">
                  <strong>{m.satirNot(x.satir, x.baslik)}</strong>
                  <span>{x.metin}</span>
                </li>
              ))}
              {girdisiz && (
                <li data-durum="kaldi">
                  <strong>{m.girdisiz}</strong>
                  <span>{m.girdisizNot}</span>
                </li>
              )}
              {oneri && !kalan?.length && r?.tur !== "derlenmedi" && (
                <li>
                  <strong>{m.hedefYapi}</strong>
                  <span>{oneri}</span>
                </li>
              )}
              {notlar.map((x) => (
                <li key={x}>
                  <strong>{m.gecerliYazim}</strong>
                  <span>{x}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </>
  );
}

/** SQL taslağını örnek tablolarda SQLite ile çalıştırır. SQL Server'ın yerini tuttuğu söylenmez. */
export function SqlDene(p: { u: Uygulama; kod: string; onSonuc?: OnSonuc }) {
  const { u, kod } = p;
  const m = metinler().uygulama;
  const neden = sqlServerNedeni(u.id);
  const [d, setD] = useState<{ kod: string; r: Degerlendirme } | null>(null);
  const [hata, setHata] = useState("");
  const [suruyor, setSuruyor] = useState(false);
  if (neden) return <p className="pb-lesson-summary">{m.sqlDenenmez(neden)}</p>;
  const dene = async () => {
    const i = denemeIstegi(u, kod);
    if (!SQL_MOTORU || !i) return setHata(m.sqlMotorYok);
    setHata("");
    setSuruyor(true);
    try {
      const r = await SQL_MOTORU.degerlendir(i);
      setD({ kod, r });
      p.onSonuc?.(kod, r.dogru);
    } catch (e) {
      setD(null);
      setHata(hataMi(e) ? e.ileti : m.deneOlmadi);
    } finally {
      setSuruyor(false);
    }
  };
  const r = d?.kod === kod ? d.r : null;
  const g = r && geriBildirim(null, r, kod);
  const h = r?.hata && hataAcikla(r.hata, [], kod);
  return (
    <>
      <div className="pb-uyg-dugmeler">
        <button
          type="button"
          className="pb-button pb-button-primary"
          disabled={suruyor || !kod.trim()}
          onClick={() => void dene()}
        >
          {m.sqlDene}
        </button>
      </div>
      <p className="pb-lesson-summary">{m.sqlDeneNot}</p>
      <div role="status" className="pb-uyg-sonuc">
        {hata && <p>{hata}</p>}
        {g && (
          <ul>
            <li data-durum={r.dogru ? "gecti" : "kaldi"}>
              <strong>{g.baslik}</strong>
              <span>{g.metin}</span>
              {g.oneri && <span>{g.oneri}</span>}
              {h && (
                <span>
                  {h.baslik}. {h.neden} {h.oneri}
                </span>
              )}
              {r.hata && <code lang="en">{r.hata.ileti}</code>}
            </li>
          </ul>
        )}
      </div>
      {r?.gelen && !r.dogru && (
        <SonucTablosu ad={m.seninSonucun} sonuc={r.gelen} />
      )}
    </>
  );
}
