import { useCallback, useEffect, useState } from "react";
import { IN_TAURI } from "../app/platform";
import { cev } from "../dil/index.ts";
import type { SessionKey } from "../profile/api";
import { type LessonProgress, markProgress } from "./api";
import {
  BOS_DURUM,
  type Deneme,
  denemeIsle,
  type OgrenmeDurumu,
} from "./durum";
import { sirayla } from "./pratikKaydi";
import type { PratikOturumu } from "./pratikPlani";

/** Tarayıcı önizlemesi: kayıtlar yalnız bu sayfanın belleğinde durur. */
let onizleme: OgrenmeDurumu = BOS_DURUM;

async function cagir<T>(ad: string, girdi: Record<string, unknown>) {
  const { invoke } = await import("@tauri-apps/api/core");
  return invoke<T>(ad, girdi);
}

export async function ogrenmeDurumu(
  session: SessionKey,
): Promise<OgrenmeDurumu> {
  if (!IN_TAURI) return onizleme;
  return cagir<OgrenmeDurumu>("learning_state", { session });
}

const REASON_LIMIT = 600;

function etkinlikIsle(
  d: OgrenmeDurumu,
  lessonId: string,
  f: (
    a: OgrenmeDurumu["activity"][number],
  ) => OgrenmeDurumu["activity"][number],
): OgrenmeDurumu {
  const eski = d.activity.find((a) => a.lessonId === lessonId) ?? {
    lessonId,
    lastAt: null,
    section: null,
    seen: false,
    bookmark: false,
  };
  return {
    ...d,
    activity: [f(eski), ...d.activity.filter((a) => a.lessonId !== lessonId)],
  };
}

export interface Ogrenme {
  /** Okunana kadar null. */
  durum: OgrenmeDurumu | null;
  hata: string | null;
  /** `pratik` verilirse yanıt, pratik oturumuyla aynı işlemde yazılır. */
  deneme: (a: Deneme, pratik?: PratikOturumu) => void;
  ziyaret: (ders: string, bolum: string | null, incelendi: boolean) => void;
  yerImi: (ders: string, acik: boolean) => void;
  isaretle: (ders: string, p: Partial<LessonProgress>) => void;
}

/** Öğrenme durumunu bir kez okur; sonraki kayıtları hem profile hem ekrandaki duruma işler. */
export function useOgrenme(session: SessionKey | null): Ogrenme {
  const [durum, setDurum] = useState<OgrenmeDurumu | null>(null);
  const [hata, setHata] = useState<string | null>(null);
  useEffect(() => {
    if (!session) return setDurum(BOS_DURUM);
    let canli = true;
    ogrenmeDurumu(session).then(
      (d) => canli && setDurum(d),
      () => {
        if (!canli) return;
        setDurum(BOS_DURUM);
        setHata(cev("Öğrenme kayıtları okunamadı."));
      },
    );
    return () => {
      canli = false;
    };
  }, [session]);

  /** Önce profile yazar; yazılamayan kayıt ekranda da işlenmiş görünmez. */
  const yaz = useCallback(
    (
      kayit: () => Promise<unknown>,
      isle: (d: OgrenmeDurumu) => OgrenmeDurumu,
      ileti: string,
    ) => {
      if (!session) return;
      const bitti = () => {
        if (!IN_TAURI) onizleme = isle(onizleme);
        setDurum((d) => isle(d ?? BOS_DURUM));
        setHata(null);
      };
      (IN_TAURI ? kayit() : Promise.resolve()).then(bitti, () =>
        setHata(ileti),
      );
    },
    [session],
  );

  const deneme = useCallback(
    (a: Deneme, pratik?: PratikOturumu) => {
      const attempt = {
        ...a,
        reason: a.reason ? [...a.reason].slice(0, REASON_LIMIT).join("") : null,
      };
      yaz(
        () =>
          sirayla(() =>
            cagir("exercise_attempt", {
              session,
              attempt,
              practice: pratik ?? null,
            }),
          ),
        (d) => ({
          ...d,
          history: denemeIsle(d.history, attempt, new Date().toISOString()),
        }),
        cev("Yanıt kaydedilemedi. Soru geçmişin bu yanıtı içermiyor."),
      );
    },
    [session, yaz],
  );

  const ziyaret = useCallback(
    (lessonId: string, section: string | null, seen: boolean) =>
      yaz(
        () => cagir("lesson_visit", { session, lessonId, section, seen }),
        (d) =>
          etkinlikIsle(d, lessonId, (a) => ({
            ...a,
            lastAt: new Date().toISOString(),
            section: section ?? a.section,
            seen: a.seen || seen,
          })),
        cev("Ders konumu kaydedilemedi."),
      ),
    [session, yaz],
  );

  const yerImi = useCallback(
    (lessonId: string, on: boolean) =>
      yaz(
        () => cagir("lesson_bookmark", { session, lessonId, on }),
        (d) => etkinlikIsle(d, lessonId, (a) => ({ ...a, bookmark: on })),
        cev("Yer imi kaydedilemedi."),
      ),
    [session, yaz],
  );

  const isaretle = useCallback(
    (lessonId: string, degisen: Partial<LessonProgress>) => {
      if (!session) return;
      const p = durum?.progress.find((x) => x.lessonId === lessonId);
      const yeni = {
        completed: p?.completed ?? false,
        review: p?.review ?? false,
        ...degisen,
      };
      yaz(
        () => markProgress(session, lessonId, yeni),
        (d) => ({
          ...d,
          progress: [
            { lessonId, ...yeni },
            ...d.progress.filter((x) => x.lessonId !== lessonId),
          ],
        }),
        cev("İşaret kaydedilemedi. Yeniden dene."),
      );
    },
    [session, durum, yaz],
  );

  return { durum, hata, deneme, ziyaret, yerImi, isaretle };
}
