import { useEffect, useState } from "react";
import { cev } from "../dil";
import { CATALOG } from "../lessons/catalog";
import type { OgrenmeDurumu } from "../lessons/durum";
import { egitimDurumu } from "../lessons/egitimDurumu";
import { EGITIMLER } from "../lessons/egitimler";
import type { EgitimBolumu } from "../session";
import { bekleyenler, oku as soruKaydi } from "../sorular/kayit";
import { oku } from "../uygulamalar/kayit";
import type { Uygulama } from "../uygulamalar/tip";
import { YUKLE } from "../uygulamalar/yukle";
import { CalismaPlani } from "./CalismaPlani";
import { ONERI_EN_COK, tumOneriler } from "./oneri";
import type { EgitimGirdisi } from "./plan";
import { Satir } from "./Satir";

/** Kayda göre en çok üç öneri (öneri yoksa bölüm görünmez) ve süreye göre çalışma planı. */
export function BugunOnerisi(props: {
  durum: OgrenmeDurumu;
  profil: string;
  siradaki: string | null;
  /** En son dokunulan, bitmemiş bitirme projesi. */
  proje: { id: string; ad: string } | null;
  onDers: (id: string) => void;
  onBolum: (b: EgitimBolumu, dil?: string) => void;
  onUygulama: (egitim: string, id: string) => void;
  onProje: (id: string) => void;
}) {
  const { durum } = props;
  const [uygulamalar, setUygulamalar] = useState<
    { egitim: string; liste: Uygulama[] }[]
  >([]);
  // Yalnız ders tamamlanmış eğitimlerin çalışmaları yüklenir; son çalışılan eğitim önce gelir.
  const biten = new Set(
    durum.progress.filter((p) => p.completed).map((p) => p.lessonId),
  );
  const siradakiEgitim = CATALOG.find((l) => l.id === props.siradaki)?.course
    .id;
  const egitimler = [
    ...new Set(CATALOG.filter((l) => biten.has(l.id)).map((l) => l.course.id)),
  ]
    .sort((a, b) => (a === siradakiEgitim ? -1 : b === siradakiEgitim ? 1 : 0))
    .join(" ");
  useEffect(() => {
    let canli = true;
    Promise.all(
      egitimler
        .split(" ")
        .filter((e) => YUKLE[e])
        .map(async (egitim) => ({
          egitim,
          liste: (await YUKLE[egitim]?.())?.UYGULAMALAR ?? [],
        })),
    ).then(
      (l) => canli && setUygulamalar(l),
      // Çalışmalar yüklenemezse öteki öneriler yine görünür.
      () => undefined,
    );
    return () => {
      canli = false;
    };
  }, [egitimler]);
  const simdi = Date.now();
  /** Bir eğitime ait kayıtlarla kurulan plan girdisi. */
  const egitimGirdisi = (id: string): EgitimGirdisi => {
    const e = EGITIMLER.find((x) => x.id === id);
    const dersler = CATALOG.filter((x) => x.course.id === id);
    const kendi = new Set(dersler.map((x) => x.id));
    const d = e && egitimDurumu(e, durum);
    const siradaki = d && d.durum !== "tamam" ? d.siradaki : null;
    const yer = siradaki ? dersler.indexOf(siradaki) : -1;
    const suz = <T extends { lessonId: string }>(l: T[]) =>
      l.filter((x) => kendi.has(x.lessonId));
    const kendiDurumu = {
      progress: suz(durum.progress),
      history: suz(durum.history),
      activity: suz(durum.activity),
    };
    return {
      egitim: id,
      oneriler: tumOneriler({
        durum: kendiDurumu,
        dersler,
        siradaki: siradaki?.id ?? null,
        uygulamalar: uygulamalar.filter((x) => x.egitim === id),
        baslandi: (u) => oku(props.profil, u).zaman > 0,
        bitirildi: (u) =>
          oku(props.profil, u.id).adim.length >= u.adimlar.length,
        proje: null,
        vakti: bekleyenler(soruKaydi(props.profil, id), simdi).length,
        simdi,
      }),
      siradaki,
      sonraki:
        yer >= 0
          ? (dersler.slice(yer + 1).find((x) => !biten.has(x.id)) ?? null)
          : null,
      yanlis: kendiDurumu.history.filter((h) => !h.lastOk).length,
      ilerleme: d ? d.biten.size / Math.max(1, dersler.length) : 0,
    };
  };
  const hepsi = tumOneriler({
    durum,
    dersler: CATALOG,
    siradaki: props.siradaki,
    uygulamalar,
    baslandi: (id) => oku(props.profil, id).zaman > 0,
    bitirildi: (u) => oku(props.profil, u.id).adim.length >= u.adimlar.length,
    proje: props.proje,
    vakti: siradakiEgitim
      ? bekleyenler(soruKaydi(props.profil, siradakiEgitim), simdi).length
      : 0,
    simdi,
  });
  const l = hepsi.slice(0, ONERI_EN_COK);
  const ders = CATALOG.findIndex((x) => x.id === props.siradaki);
  const plan = (
    <CalismaPlani
      key={props.profil}
      profil={props.profil}
      egitimGirdisi={egitimGirdisi}
      genel={{
        oneriler: hepsi,
        siradaki: CATALOG[ders] ?? null,
        sonraki:
          CATALOG.slice(ders + 1).find(
            (x) => x.course.id === siradakiEgitim && !biten.has(x.id),
          ) ?? null,
      }}
      onDers={props.onDers}
      onBolum={props.onBolum}
      onUygulama={props.onUygulama}
      onProje={props.onProje}
    />
  );
  if (!l.length) return plan;
  return (
    <>
      <section className="pb-ana-liste" aria-labelledby="pb-bugun-baslik">
        <h2 id="pb-bugun-baslik">{cev("Bugün ne çalışabilirsin?")}</h2>
        <ul>
          {l.map((o) =>
            o.tur === "yanlis" ? (
              <Satir
                key={o.tur}
                simge="reset"
                ad={cev("Yanlış yaptığın soruları yeniden çöz")}
                yer={cev("{0} soru bekliyor", o.sayi)}
                ac={() => props.onBolum("yanlislar")}
              />
            ) : o.tur === "vakti" ? (
              <Satir
                key={o.tur}
                simge="reset"
                ad={cev("Vakti gelen soruları çöz")}
                yer={cev("{0} soru bekliyor", o.sayi)}
                ac={() => props.onBolum("sorular")}
              />
            ) : o.tur === "devam" ? (
              <Satir
                key={o.tur}
                simge="layout"
                ad={o.ad}
                yer={cev("Yarım kalan çalışman")}
                ac={() =>
                  o.egitim
                    ? props.onUygulama(o.egitim, o.id)
                    : props.onProje(o.id)
                }
              />
            ) : o.tur === "onkosul" ? (
              <Satir
                key={o.tur}
                simge="book"
                ad={o.ders.title}
                yer={cev("Atladığın ders · sıradaki dersten önce gelir")}
                ac={() => props.onDers(o.ders.id)}
              />
            ) : o.tur === "uygulama" ? (
              <Satir
                key={o.tur}
                simge="lab"
                ad={o.ad}
                yer={cev("Uygulama · dersleri tamam · {0}", o.sure)}
                ac={() => props.onUygulama(o.egitim, o.id)}
              />
            ) : (
              <Satir
                key={o.tur}
                simge={o.tur === "yerimi" ? "bookmark" : "book"}
                ad={o.ders.title}
                yer={
                  o.tur === "tekrar"
                    ? cev("Tekrar · {0} gündür açmadın", o.gun)
                    : cev("Yer imi koyduğun ders")
                }
                ac={() => props.onDers(o.ders.id)}
              />
            ),
          )}
        </ul>
      </section>
      {plan}
    </>
  );
}
