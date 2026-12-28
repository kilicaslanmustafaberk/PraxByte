/**
 * 0.8.5 SQL bitirme projesi. Solda senaryo, şema ve veriler; sağda görevler. Öğrenci sorgusunu yazar,
 * kaydeder ve beklenen sonuçla kendisi karşılaştırır. Uygulama sorguyu çalıştırmaz ve doğru sayılmasına
 * karar vermez; işaretler öğrencinin kendi denetimidir.
 */
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { CikisSirasi } from "../app/cikisSirasi.ts";
import { navigate, projeListesi, viewFor } from "../app/navigation";
import { IN_TAURI } from "../app/platform";
import { type Screen, Shell } from "../app/Shell";
import { cev, cevAd } from "../dil";
import { SorguMetni, TabloGorunumu } from "../lessons/tsql/Gorunum";
import type { SessionKey } from "../profile/api";
import { useSonYazim } from "../profile/sonYazim";
import { useProfileState } from "../profile/store";
import { createAutosave, type SaveStatus } from "../prototype/autosave";
import { Sema } from "../sqlgorsel/Sema";
import { VERITABANLARI } from "../sqlgorsel/veritabanlari.ts";
import { openProject, saveProject } from "./api";
import { loadProject } from "./catalog";
import {
  type Calisma,
  calismaOku,
  type Deneme,
  denemeTablosu,
  type SqlDegerlendirme,
  type SqlGorev,
} from "./sql/tanim.ts";
import type { ProjectContent, ProjectMeta } from "./types";
import "../sqlgorsel/sqlgorsel.css";

const PREVIEW_SESSION: SessionKey = { profileId: "onizleme", epoch: 0 };

export function SqlProje({
  meta,
  gorev,
}: {
  meta: ProjectMeta;
  gorev: (content: ProjectContent, onLesson: (id: string) => void) => ReactNode;
}) {
  const profile = useProfileState();
  const session = profile.session ?? (IN_TAURI ? null : PREVIEW_SESSION);
  const [content, setContent] = useState<ProjectContent | null>(null);
  const [hata, setHata] = useState<string | null>(null);
  const [c, setC] = useState<Calisma>(calismaOku(null));
  const [durum, setDurum] = useState<SaveStatus | null>(null);
  const [tablo, setTablo] = useState<string | null>(null);
  const kayit = useRef({ revision: 0, c });

  const autosave = useMemo(
    () =>
      createAutosave(
        async () => {
          if (!session) return;
          const r = await saveProject(
            session,
            meta.id,
            meta.version,
            kayit.current.revision,
            JSON.stringify(kayit.current.c),
          );
          kayit.current.revision = r.revision;
        },
        setDurum,
        () => undefined,
      ),
    [session, meta],
  );
  // Bekleme süresi dolmadan çıkılırsa son yazılan yine kaydedilir.
  useSonYazim(
    () => autosave.flush(),
    () =>
      autosave.pending()
        ? [
            {
              kimlik: `proje/${meta.id}`,
              ad: meta.title,
              metin: JSON.stringify(kayit.current.c, null, 2),
            },
          ]
        : [],
  );
  useEffect(() => () => autosave.dispose(), [autosave]);
  useEffect(() => {
    let live = true;
    (async () => {
      const p = await loadProject(meta.id);
      const w = session ? await openProject(session, meta.id) : null;
      if (!live) return;
      const eski = calismaOku(w?.code ?? null);
      kayit.current = { revision: w?.revision ?? 0, c: eski };
      setC(eski);
      setContent(p);
      // İlk açılışta kayıt oluşur ve proje listesinde "Devam ediyor" görünür.
      if (!w && session) autosave.change();
    })().catch(() => live && setHata(cev("Proje açılamadı. Yeniden dene.")));
    return () => {
      live = false;
    };
  }, [meta, session, autosave]);

  const degis = (yeni: Calisma) => {
    kayit.current.c = yeni;
    setC(yeni);
    if (session) autosave.change();
  };
  const cikis = useRef(new CikisSirasi<() => Promise<void>>());
  const git = (is: () => Promise<void>) =>
    void cikis.current
      .iste(is, "ayrilis", {
        hazirla: () => autosave.flush(),
        calistir: (x) => x(),
        kaydedilemedi: () =>
          setHata(
            cev("Sorguların kaydedilemedi; ekrandan çıkılmadı. Yeniden dene."),
          ),
      })
      .catch(() => setHata(cev("İşlem tamamlanamadı. Yeniden dene.")));
  const leave = (s: Screen) =>
    git(() => navigate(viewFor(s === "profile" ? "lessons" : s)));
  const onLesson = (lesson: string) =>
    git(() => navigate({ screen: "lessons", lesson, returnTo: meta.id }));

  const d = content?.evaluation as SqlDegerlendirme | undefined;
  const vt = VERITABANLARI.find((x) => x.kimlik === d?.veritabani);
  const veri = vt?.tablolar.find((t) => t.ad === tablo);
  return (
    <Shell
      screen="lessons"
      trail={[cev("Eğitimler"), meta.course.title, cev("Projeler"), meta.title]}
      unsavedFiles={() => []}
      onGecis={git}
      onBack={() => git(() => navigate(projeListesi(meta.course.id)))}
      backLabel={cev("Geri: proje listesi")}
      onNavigate={leave}
      status={
        <span>
          {session
            ? (durum ?? cev("Sorguların bu profilde saklanır."))
            : cev("Profilsiz kullanımda sorguların saklanmaz.")}
        </span>
      }
    >
      {hata && (
        <p className="pb-notice pb-notice-warn" role="alert">
          {hata}
        </p>
      )}
      {!content || !d || !vt ? (
        <div className="loading-screen" role="status">
          {cev("Proje yükleniyor…")}
        </div>
      ) : (
        <div className="pb-sql-proje">
          <div>
            <header className="pb-card-section">
              <p className="pb-lesson-num">
                {cev("SQL bitirme projesi · {0}", cevAd(meta.level))}
              </p>
              <h1>{meta.title}</h1>
              <p>
                {cev("Bu ekran sorgunu")} <strong>{cev("çalıştırmaz")}</strong>{" "}
                {cev(
                  "ve doğru olup olmadığına karar vermez. Sorgunu yaz, beklenen sonucu aç ve kendi yazımının bu sonucu neden vereceğini satır satır denetle. Kendi bilgisayarında SQL Server varsa sorguyu orada deneyebilirsin.",
                )}
              </p>
              <p className="pb-demo-note">
                {cev(
                  "Beklenen sonuçlar ders verisiyle hesaplandı ve ayrı bir motorla karşılaştırıldı; gerçek SQL Server’da henüz denenmedi.",
                )}
              </p>
            </header>
            <section className="pb-card-section">
              <h2>{cev("Veritabanı: {0}", vt.ad)}</h2>
              <Sema vt={vt} secili={tablo} onSec={setTablo} />
              <div className="pb-ex-actions">
                {vt.tablolar.map((t) => (
                  <button
                    key={t.ad}
                    type="button"
                    className="pb-button"
                    aria-pressed={t.ad === tablo}
                    onClick={() => setTablo(t.ad === tablo ? null : t.ad)}
                  >
                    {t.ad}
                  </button>
                ))}
              </div>
              {veri ? (
                <TabloGorunumu {...veri} turler />
              ) : (
                <p className="pb-project-sub">
                  {cev("Verisini görmek istediğin tabloyu seç.")}
                </p>
              )}
            </section>
            {gorev(content, onLesson)}
          </div>
          <div>
            <p className="pb-project-sub" role="status">
              {cev(
                "Kendi denetiminden geçirdiğin görev: {0} / {1}",
                d.gorevler.filter((g) => c.denetlendi.includes(g.id)).length,
                d.gorevler.length,
              )}
            </p>
            {d.gorevler.map((g, i) => (
              <GorevKarti
                key={g.id}
                g={g}
                no={i + 1}
                vt={vt}
                sql={c.sorgular[g.id] ?? ""}
                yardim={c.yardim[g.id] ?? 0}
                denetlendi={c.denetlendi.includes(g.id)}
                onSql={(s) =>
                  // Değişen sorgu yeniden denetlenmelidir.
                  degis({
                    ...c,
                    sorgular: { ...c.sorgular, [g.id]: s },
                    denetlendi: c.denetlendi.filter((x) => x !== g.id),
                  })
                }
                onYardim={() =>
                  degis({
                    ...c,
                    yardim: { ...c.yardim, [g.id]: (c.yardim[g.id] ?? 0) + 1 },
                  })
                }
                onDenetle={(x) =>
                  degis({
                    ...c,
                    denetlendi: x
                      ? [...c.denetlendi, g.id]
                      : c.denetlendi.filter((y) => y !== g.id),
                  })
                }
              />
            ))}
          </div>
        </div>
      )}
    </Shell>
  );
}

type Vt = (typeof VERITABANLARI)[number];

function GorevKarti(props: {
  g: SqlGorev;
  no: number;
  vt: Vt;
  sql: string;
  yardim: number;
  denetlendi: boolean;
  onSql: (s: string) => void;
  onYardim: () => void;
  onDenetle: (x: boolean) => void;
}) {
  const { g, no, vt, sql, yardim } = props;
  const [beklenen, setBeklenen] = useState(false);
  const n = g.ipuclari.length;
  const siradaki =
    yardim < n
      ? cev("{0}. ipucunu aç", yardim + 1)
      : yardim === n
        ? cev("Örnek çözümü göster")
        : yardim === n + 1
          ? cev("Diğer yazımları ve sık yapılan hatayı göster")
          : null;
  return (
    <section
      className="pb-card-section pb-sql-gorev"
      aria-labelledby={`pb-gorev-${g.id}`}
    >
      <h2 id={`pb-gorev-${g.id}`}>
        {`${no}. ${g.baslik}`}
        {props.denetlendi && (
          <span className="pb-badge">{cev("Kendin denetledin")}</span>
        )}
      </h2>
      <p>{g.istek}</p>
      <ul>
        {g.kurallar.map((k) => (
          <li key={k}>{k}</li>
        ))}
      </ul>
      <p className="pb-demo-note">
        <strong>{cev("Sınır durumu:")}</strong> {g.sinir}
      </p>
      <label>
        {cev("Sorgun")}
        <textarea
          className="pb-sql-yazi"
          spellCheck={false}
          autoComplete="off"
          maxLength={2300}
          rows={Math.min(24, Math.max(6, sql.split("\n").length + 1))}
          value={sql}
          onChange={(e) => props.onSql(e.target.value)}
        />
      </label>
      <div className="pb-ex-actions">
        <button
          type="button"
          className="pb-button"
          aria-expanded={beklenen}
          onClick={() => setBeklenen(!beklenen)}
        >
          {beklenen
            ? cev("Beklenen sonucu gizle")
            : cev("Beklenen sonucu göster")}
        </button>
        {siradaki && (
          <button type="button" className="pb-button" onClick={props.onYardim}>
            {siradaki}
          </button>
        )}
      </div>
      {beklenen && (
        <div className="pb-sql-beklenen">
          {g.beklenen && (
            <TabloGorunumu
              ad={cev(
                "Beklenen sonuç · {0} satır{1}",
                g.beklenen.satirlar.length,
                g.sirali ? cev(" · sıra önemli") : "",
              )}
              sutunlar={g.beklenen.sutunlar.map(([ad, tur]) => ({ ad, tur }))}
              satirlar={g.beklenen.satirlar}
            />
          )}
          {g.denemeler?.map((x) => (
            <DenemeGorunumu key={x.ad} d={x} vt={vt} />
          ))}
          <label className="pb-sql-denetle">
            <input
              type="checkbox"
              checked={props.denetlendi}
              disabled={!sql.trim()}
              onChange={(e) => props.onDenetle(e.target.checked)}
            />
            {cev(
              "Sorgumu bu sonuçla karşılaştırdım; sütunlar, satırlar ve sınır durumu tutuyor.",
            )}
          </label>
        </div>
      )}
      {yardim > 0 && (
        <ol className="pb-sql-ipucu">
          {g.ipuclari.slice(0, yardim).map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ol>
      )}
      {yardim > n && (
        <>
          <h3>{cev("Örnek çözüm")}</h3>
          <p className="pb-project-sub">
            {cev(
              "Tek doğru yazım bu değildir. Senin yazdığın metin değiştirilmedi.",
            )}
          </p>
          <SorguMetni satirlar={g.cozum} />
          <ul>
            {g.aciklama.map((a) => (
              <li key={a.line}>{cev("{0}. satır: {1}", a.line, a.text)}</li>
            ))}
          </ul>
        </>
      )}
      {yardim > n + 1 && (
        <>
          {g.diger.map((x) => (
            <div key={x.ad}>
              <h3>{cev("Başka bir doğru yazım: {0}", x.ad)}</h3>
              <SorguMetni satirlar={x.sql} />
            </div>
          ))}
          <h3>{cev("Sık yapılan hata")}</h3>
          <SorguMetni satirlar={g.tuzak.sql} />
          <p>{g.tuzak.neden}</p>
        </>
      )}
    </section>
  );
}

function DenemeGorunumu({ d, vt }: { d: Deneme; vt: Vt }) {
  const degisen = Object.entries(d.degisen);
  return (
    <div>
      <h3>{cev("Deneme: {0}", d.ad)}</h3>
      {d.degistir && (
        <p>
          <code>{d.degistir[0]}</code> {cev("yerine")}{" "}
          <code>{d.degistir[1]}</code> {cev("yazılır.")}
        </p>
      )}
      {d.cagri && <SorguMetni satirlar={d.cagri} />}
      {d.hata && (
        <p>
          {cev("Beklenen hata:")}{" "}
          <strong>{`${d.hata.no} · ${d.hata.ileti}`}</strong>
        </p>
      )}
      {d.ileti && (
        <p>
          {cev("Beklenen ileti:")} <strong>{d.ileti}</strong>
        </p>
      )}
      {!degisen.length && <p>{cev("Hiçbir tablo değişmez.")}</p>}
      {degisen.map(([ad, satirlar]) => {
        const t = vt.tablolar.find((x) => x.ad === ad);
        return (
          t && (
            <TabloGorunumu
              key={ad}
              {...denemeTablosu(t, satirlar)}
              ad={cev("{0} · beklenen son hâli", ad)}
            />
          )
        );
      })}
    </div>
  );
}
