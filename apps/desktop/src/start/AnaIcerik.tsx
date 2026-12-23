import { useEffect, useState } from "react";
import { dil, metinler } from "../dil";
import { IlerlemeCubugu } from "../lessons/DersListesi";
import { sonDersler } from "../lessons/durum";
import { EgitimKarti } from "../lessons/EgitimKarti";
import { egitimDurumu, sonEgitim } from "../lessons/egitimDurumu";
import { EGITIMLER, type Egitim } from "../lessons/egitimler";
import { Kapak } from "../lessons/Kapak";
import { useOgrenme } from "../lessons/ogrenme";
import { listNotes, type NoteSummary, openNote } from "../notes/api";
import type { SessionKey } from "../profile/api";
import { listProjects, type ProjectSummary } from "../projects/api";
import { projectMeta } from "../projects/catalog";
import { type EgitimBolumu, readUnsaved } from "../session";
import { Icon, type IconName } from "../ui/icons";
import { HizliPratik } from "./HizliPratik";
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

export interface AnaIcerikProps {
  session: SessionKey | null;
  profilId?: string;
  /** Kod editöründe son açılan dosya; ders kaydıyla karıştırılmaz. */
  sonDosya: string | null;
  learn: (lesson: string, devam?: boolean) => void;
  onEgitim: (egitim: string) => void;
  onBolum: (b: EgitimBolumu) => void;
  onTour?: () => void;
  onOpenEditor: () => void;
  onOpenNotes: () => void;
  onOpenLab: () => void;
  onOpenCppLab: () => void;
  onOpenSql: () => void;
  onOpenLabs: () => void;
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
  const digerleri = liste.filter((x) => x !== one);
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
  const degisen = readUnsaved();

  return (
    <>
      <div className="pb-ana-ust">
        <section
          className="pb-hero"
          data-egitim={one?.e.id}
          aria-labelledby="pb-hero-baslik"
        >
          {one && <Kapak egitim={one.e.id} olcu="70vw" />}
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
                <h2 id="pb-hero-baslik">{one.d.siradaki.title}</h2>
                <p>{bolum ? m.sonBolum(bolum) : one.d.siradaki.summary}</p>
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
        {yeni ? (
          <section className="pb-ana-pratik" aria-labelledby="pb-nasil-baslik">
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
      </div>
      {ogrenme.hata && (
        <p className="pb-notice pb-notice-warn" role="alert">
          {ogrenme.hata}
        </p>
      )}
      <div className="pb-ana-orta">
        <section aria-labelledby="pb-egitim-baslik">
          <div className="pb-ana-baslik">
            <h2 id="pb-egitim-baslik">{yeni ? m.baska : m.diger}</h2>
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
          <ul className="pb-egitim-kartlari">
            {digerleri.map(({ e, d }) => (
              <EgitimKarti
                key={e.id}
                e={yeni ? { ...e, tanim: m.kime[e.id] ?? e.tanim } : e}
                d={d}
                onEgitim={() => props.onEgitim(e.id)}
                onDers={(l) => props.learn(l.id, d.kaldigi)}
              />
            ))}
          </ul>
        </section>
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
          </ul>
        </section>
      </div>
      {(calismalar.length > 0 || notlar.length > 0 || degisen.length > 0) && (
        <div className="pb-ana-alt">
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

function Satir(props: {
  simge: IconName;
  ad: string;
  yer: string;
  lab?: string;
  ac: () => void;
}) {
  return (
    <li>
      <button type="button" data-lab={props.lab} onClick={props.ac}>
        <Icon name={props.simge} size={20} />
        <span>{props.ad}</span>
        <small>{props.yer}</small>
      </button>
    </li>
  );
}
