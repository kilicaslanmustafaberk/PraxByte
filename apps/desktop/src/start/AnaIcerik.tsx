import { useEffect, useMemo, useState } from "react";
import { cev, dil, metinler } from "../dil";
import { dosyalar as jsDosyalari } from "../jslab/kayit";
import { IlerlemeCubugu } from "../lessons/DersListesi";
import { sonDersler } from "../lessons/durum";
import { egitimDurumu, sonEgitim } from "../lessons/egitimDurumu";
import { EGITIMLER, type Egitim } from "../lessons/egitimler";
import { MetroHarita } from "../lessons/MetroHarita";
import { haritaDurumu } from "../lessons/metro";
import { useOgrenme } from "../lessons/ogrenme";
import { durakOzeti, useSure } from "../lessons/useSure";
import { listNotes, type NoteSummary, openNote } from "../notes/api";
import type { SessionKey } from "../profile/api";
import { listProjects, type ProjectSummary } from "../projects/api";
import { projectMeta } from "../projects/catalog";
import { type EgitimBolumu, readUnsaved, writeSession } from "../session";
import { Icon, type IconName } from "../ui/icons";
import { BugunOnerisi } from "./BugunOnerisi";
import { Hat, sureYaz } from "./Hat";
import { HizliPratik } from "./HizliPratik";
import { Satir } from "./Satir";
import "../lessons/dersler.css";
import "./ana.css";

const ILK_EGITIM = "cpp";

/** "bugün", "dün", "3 gün önce"; bir haftadan eskiyse tarih. */
export function neZaman(iso: string, simdi = new Date()): string {
  const gun = (d: Date) =>
    Math.round(
      new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 864e5,
    );
  const t = new Date(iso);
  const fark = gun(t) - gun(simdi);
  return fark > -7
    ? new Intl.RelativeTimeFormat(dil(), { numeric: "auto" }).format(
        fark,
        "day",
      )
    : new Intl.DateTimeFormat(dil(), { dateStyle: "medium" }).format(t);
}

interface Calisma {
  anahtar: string;
  simge: IconName;
  ad: string;
  yer: string;
  ac: () => void;
}

/** Harita sayfası, ana sayfada basılan durakla açılır. */
const gecmisDuragi = (id: string) => writeSession("praxbyte.harita-durak", id);

export interface AnaIcerikProps {
  session: SessionKey | null;
  profilId?: string;
  /** Kod editöründe son açılan dosya; ders kaydıyla karıştırılmaz. */
  sonDosya: string | null;
  learn: (lesson: string, devam?: boolean) => void;
  onEgitim: (egitim: string) => void;
  onBolum: (b: EgitimBolumu, dil?: string) => void;
  onTour?: () => void;
  onOpenEditor: () => void;
  onOpenNotes: () => void;
  onOpenLab: () => void;
  onOpenCppLab: () => void;
  onOpenSql: () => void;
  onOpenJs: () => void;
  onOpenWeb: () => void;
  onUygulama: (egitim: string, id: string) => void;
  onOpenGit: () => void;
  onOpenPython: () => void;
  onOpenC: () => void;
  onOpenDevre: () => void;
  onOpenLabs: () => void;
  onOpenHarita: () => void;
  onOpenProject: (id: string) => void;
}

/** Ana sayfanın kayda göre değişen içeriği (0.9.1). Editör yüklemez. */
export default function AnaIcerik(props: AnaIcerikProps) {
  const { session } = props;
  const m = metinler().ana;
  const ogrenme = useOgrenme(session);
  const [notlar, setNotlar] = useState<NoteSummary[]>([]);
  const [projeler, setProjeler] = useState<ProjectSummary[]>([]);
  useEffect(() => {
    if (!session) return;
    let canli = true;
    // Okunamayan bölüm gösterilmez; kendi ekranı hatayı ayrıntısıyla bildirir.
    listNotes(session, false).then(
      (n) => canli && setNotlar(n.notes.slice(0, 3)),
      () => undefined,
    );
    listProjects(session).then(
      (p) => canli && setProjeler(p),
      () => undefined,
    );
    return () => {
      canli = false;
    };
  }, [session]);

  const { durum } = ogrenme;
  const [sureler, setSureler] = useState<Record<string, number> | null>(null);
  useEffect(() => {
    let canli = true;
    // Süre yalnız bir tahmindir; okunamazsa gösterilmez.
    import("../lessons/sure.json").then(
      (x) => canli && setSureler(x.default),
      () => undefined,
    );
    return () => {
      canli = false;
    };
  }, []);
  const etkinEgitim = durum && sonEgitim(EGITIMLER, durum);
  const sure = useSure();
  const harita = useMemo(
    () => haritaDurumu(durum, etkinEgitim),
    [durum, etkinEgitim],
  );
  if (!durum) return null;

  const eski = localStorage.getItem(`lesson-${props.profilId}`);
  const son =
    sonEgitim(EGITIMLER, durum) ??
    // 0.8.7 öncesinden kalan son ders kaydı.
    EGITIMLER.find((e) => e.dersler.some((l) => l.id === eski)) ??
    null;
  const liste = EGITIMLER.map((e) => ({ e, d: egitimDurumu(e, durum) }));
  const yeni = !son && liste.every((x) => x.d.durum === "yeni");
  const acik = (e: Egitim | null) =>
    liste.find((x) => x.e === e && x.d.durum !== "tamam");
  const one =
    acik(son) ??
    liste.find((x) => x.d.durum === "devam") ??
    liste.find((x) => x.e.id === ILK_EGITIM && x.d.durum !== "tamam") ??
    liste.find((x) => x.d.durum !== "tamam");
  // Başlanmış eğitimler önce gelir; sıra bunun dışında değişmez.
  const sirali = [...liste].sort(
    (a, b) =>
      Number(b === one && !yeni) - Number(a === one && !yeni) ||
      Number(b.d.durum === "devam") - Number(a.d.durum === "devam"),
  );
  const dersSuresi = one && sureler?.[one.d.siradaki.id];
  const bolum = one?.d.kaldigi
    ? sonDersler(durum).find((a) => a.lessonId === one.d.siradaki.id)?.section
    : null;

  const calismalar: Calisma[] = projeler
    .filter((p) => p.status === "devam" && projectMeta(p.projectId))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 2)
    .map((p) => ({
      anahtar: p.projectId,
      simge: "layout",
      ad: projectMeta(p.projectId)?.title ?? "",
      yer: m.proje(neZaman(p.updatedAt)),
      ac: () => props.onOpenProject(p.projectId),
    }));
  const sonProje = calismalar[0]
    ? { id: calismalar[0].anahtar, ad: calismalar[0].ad }
    : null;
  if (props.sonDosya)
    calismalar.push({
      anahtar: "editor",
      simge: "code",
      ad: props.sonDosya.replace(/-([^-]+)$/, ".$1"),
      yer: m.editor,
      ac: props.onOpenEditor,
    });
  const sonCpp = localStorage.getItem(`cpp-son-${props.profilId}`);
  if (sonCpp)
    calismalar.push({
      anahtar: "cpp",
      simge: "terminal",
      ad: `${sonCpp.replace(/^cpp-/, "")}.cpp`,
      yer: m.cppLab,
      ac: props.onOpenCppLab,
    });
  const sonJs = props.profilId && jsDosyalari(props.profilId)[0];
  if (sonJs)
    calismalar.push({
      anahtar: "js",
      simge: "terminal",
      ad: sonJs.ad,
      yer: m.jsLab,
      ac: props.onOpenJs,
    });
  const degisen = readUnsaved();

  return (
    <>
      <div className="pb-ana-ust">
        <section
          className="pb-hero"
          data-egitim={one?.e.id}
          aria-labelledby="pb-hero-baslik"
        >
          <div>
            {!one ? (
              <>
                <h2 id="pb-hero-baslik">{m.hepsiBitti}</h2>
                <p>{m.hepsiBittiNot}</p>
                <button
                  type="button"
                  className="pb-button pb-button-primary"
                  onClick={() => props.onBolum("pratik")}
                >
                  {m.karisik}
                </button>
              </>
            ) : yeni ? (
              <>
                <p className="pb-ust-not">{m.buradan}</p>
                <h2 id="pb-hero-baslik">{m.ilkAdim}</h2>
                <p>{m.ilkDers(one.e.ad)}</p>
                <button
                  type="button"
                  className="pb-button pb-button-primary"
                  onClick={() => props.learn(one.d.siradaki.id)}
                >
                  {m.ilkDerseBasla}
                  <Icon name="forward" size={16} />
                </button>
              </>
            ) : (
              <>
                <p className="pb-ust-not">
                  {one.d.kaldigi
                    ? m.kaldiginYer(one.e.ad)
                    : m.siradaki(one.e.ad)}
                </p>
                <h2 id="pb-hero-baslik">
                  {cev("Sonraki durak: {0}", one.d.siradaki.title)}
                </h2>
                <p>{bolum ? m.sonBolum(bolum) : one.d.siradaki.summary}</p>
                {dersSuresi && (
                  <p className="pb-hero-sure">
                    {cev("Bu ders {0} sürer.", sureYaz(dersSuresi))}
                  </p>
                )}
                <IlerlemeCubugu
                  ad={one.e.ad}
                  biten={one.d.biten.size}
                  sayi={one.e.dersler.length}
                />
                <div className="pb-actions">
                  <button
                    type="button"
                    className="pb-button pb-button-primary"
                    onClick={() =>
                      props.learn(one.d.siradaki.id, one.d.kaldigi)
                    }
                  >
                    {m.devam}
                    <Icon name="forward" size={16} />
                  </button>
                  <button
                    type="button"
                    className="pb-button"
                    onClick={() => props.onEgitim(one.e.id)}
                  >
                    {m.egitimiAc(one.e.ad)}
                  </button>
                </div>
              </>
            )}
          </div>
        </section>
        <div className="pb-ana-harita">
          <MetroHarita
            h={harita}
            sade={one?.e.id ?? ILK_EGITIM}
            egitim={one?.e.id ?? ILK_EGITIM}
            ozet={(d) => durakOzeti(d, harita, sure)}
            onSec={(d) => {
              gecmisDuragi(d.id);
              props.onOpenHarita();
            }}
          />
          <button
            type="button"
            className="pb-baglanti"
            onClick={props.onOpenHarita}
          >
            {cev("Haritanın tamamını aç")}
          </button>
        </div>
      </div>
      {ogrenme.hata && (
        <p className="pb-notice pb-notice-warn" role="alert">
          {ogrenme.hata}
        </p>
      )}
      <div className="pb-ana-orta">
        <section aria-labelledby="pb-egitim-baslik">
          <div className="pb-ana-baslik">
            <h2 id="pb-egitim-baslik">{yeni ? m.baska : cev("Hatların")}</h2>
            {!yeni && (
              <button
                type="button"
                className="pb-baglanti"
                onClick={() => props.onBolum("ilerleme")}
              >
                {m.ilerlemen}
              </button>
            )}
          </div>
          <ul className="pb-hatlar">
            {sirali.map(({ e, d }) => (
              <Hat
                key={e.id}
                e={e}
                d={d}
                tanim={(yeni && m.kime[e.id]) || e.tanim}
                sureler={sureler}
                onEgitim={() => props.onEgitim(e.id)}
                onDers={(l) => props.learn(l.id, d.kaldigi)}
              />
            ))}
          </ul>
        </section>
        <div className="pb-ana-yan">
          {yeni ? (
            <section
              className="pb-ana-pratik"
              aria-labelledby="pb-nasil-baslik"
            >
              <h2 id="pb-nasil-baslik">{m.nasil}</h2>
              <ol className="pb-ana-adimlar">
                {m.adimlar.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ol>
              {props.onTour && (
                <button
                  type="button"
                  className="pb-button"
                  onClick={props.onTour}
                >
                  {m.tani}
                </button>
              )}
            </section>
          ) : (
            <HizliPratik
              dil={one?.e.id ?? ILK_EGITIM}
              durum={durum}
              deneme={ogrenme.deneme}
              onBolum={props.onBolum}
            />
          )}
          <section className="pb-ana-liste" aria-labelledby="pb-lab-baslik">
            <div className="pb-ana-baslik">
              <h2 id="pb-lab-baslik">{m.lablar}</h2>
              <button
                type="button"
                className="pb-baglanti"
                onClick={props.onOpenLabs}
              >
                {m.hepsi}
              </button>
            </div>
            <ul>
              <Satir
                simge="chip"
                ad={m.labAsm}
                yer="Assembly 8086"
                lab="asm"
                ac={props.onOpenLab}
              />
              <Satir
                simge="terminal"
                ad={m.labCpp}
                yer="C++20"
                lab="cpp"
                ac={props.onOpenCppLab}
              />
              <Satir
                simge="table"
                ad={m.labSql}
                yer={m.gorselSql}
                lab="sql"
                ac={props.onOpenSql}
              />
              <Satir
                simge="code"
                ad={m.labJs}
                yer="JavaScript"
                lab="js"
                ac={props.onOpenJs}
              />
              <Satir
                simge="code"
                ad={m.labWeb}
                yer="HTML, CSS"
                lab="web"
                ac={props.onOpenWeb}
              />
              <Satir
                simge="terminal"
                ad={m.labGit}
                yer="Git"
                lab="git"
                ac={props.onOpenGit}
              />
              <Satir
                simge="terminal"
                ad={m.labPython}
                yer="Python 3.14"
                lab="py"
                ac={props.onOpenPython}
              />
              <Satir
                simge="terminal"
                ad={m.labC}
                yer="C17"
                lab="c"
                ac={props.onOpenC}
              />
              <Satir
                simge="chip"
                ad={m.labDevre}
                yer={m.labDevreYer}
                lab="devre"
                ac={props.onOpenDevre}
              />
            </ul>
          </section>
        </div>
      </div>
      {(!yeni ||
        calismalar.length > 0 ||
        notlar.length > 0 ||
        degisen.length > 0) && (
        <div className="pb-ana-alt">
          {!yeni && props.profilId && (
            <BugunOnerisi
              durum={durum}
              profil={props.profilId}
              siradaki={one?.d.siradaki.id ?? null}
              proje={sonProje}
              onDers={(id) => props.learn(id)}
              onBolum={props.onBolum}
              onUygulama={props.onUygulama}
              onProje={props.onOpenProject}
            />
          )}
          {(calismalar.length > 0 || degisen.length > 0) && (
            <section
              className="pb-ana-liste"
              aria-labelledby="pb-calisma-baslik"
            >
              <h2 id="pb-calisma-baslik">{m.sonCalisma}</h2>
              <ul>
                {calismalar.map((c) => (
                  <Satir key={c.anahtar} {...c} />
                ))}
              </ul>
              {degisen.length > 0 && (
                <p className="pb-ana-uyari">{m.degisen(degisen.join(", "))}</p>
              )}
            </section>
          )}
          {notlar.length > 0 && session && (
            <section className="pb-ana-liste" aria-labelledby="pb-not-baslik">
              <div className="pb-ana-baslik">
                <h2 id="pb-not-baslik">{m.sonNotlar}</h2>
                <button
                  type="button"
                  className="pb-baglanti"
                  onClick={props.onOpenNotes}
                >
                  {m.defter}
                </button>
              </div>
              <ul>
                {notlar.map((n) => (
                  <Satir
                    key={n.id}
                    simge="note"
                    ad={n.title.trim() || m.basliksiz}
                    yer={neZaman(n.updatedAt)}
                    // Not defteri son açılan notla başlar; seçilen not önce son not yapılır.
                    ac={() =>
                      void openNote(session, n.id).then(
                        props.onOpenNotes,
                        props.onOpenNotes,
                      )
                    }
                  />
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </>
  );
}
