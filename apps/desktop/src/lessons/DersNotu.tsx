import { type RefObject, useEffect, useMemo, useRef, useState } from "react";
import {
  createNote,
  type Note,
  type NoteSummary,
  noteAction,
  openNote,
  saveNote,
} from "../notes/api";
import type { SessionKey } from "../profile/api";
import { createAutosave, type SaveStatus } from "../prototype/autosave";
import type { LessonMeta } from "./catalog";

/** Dersten çıkmadan önce bekleyen not kaydını yazdırır. */
export interface NotKapisi {
  bekliyor: () => boolean;
  yaz: () => Promise<void>;
  metin: () => string;
}

interface Acik {
  id: string | null;
  revision: number;
  title: string;
  body: string;
  savedBody: string;
}
const BOS: Acik = { id: null, revision: 0, title: "", body: "", savedBody: "" };

/**
 * Derse bağlı kişisel not (0.8.10A). Not defterindeki sıradan bir nottur: arama, çöp kutusu ve
 * yedek oradan gelir. Kapalı başlar; yazmaya başlanmadan not oluşturulmaz.
 */
export default function DersNotu(props: {
  session: SessionKey;
  ders: LessonMeta;
  /** Bu derse bağlı notlar, en yeni önce. */
  notlar: NoteSummary[];
  kapi: RefObject<NotKapisi | null>;
  onDegisti: () => void;
  onNotDefteri: () => void;
}) {
  const { session, ders, notlar, kapi } = props;
  const [metin, setMetin] = useState<string | null>(null);
  const [kayitli, setKayitli] = useState(false);
  const [durum, setDurum] = useState<SaveStatus | null>(null);
  const [silinen, setSilinen] = useState<string | null>(null);
  const [hata, setHata] = useState<string | null>(null);
  const [mesgul, setMesgul] = useState(false);
  const acik = useRef<Acik>({ ...BOS });
  const degisti = useRef(props.onDegisti);
  degisti.current = props.onDegisti;

  const kayit = useMemo(
    () =>
      createAutosave(
        async () => {
          const a = acik.current;
          if (a.body === a.savedBody) return;
          if (!a.id) {
            // Silinip boşaltılmış ya da yalnız boşluk içeren metin için not açılmaz.
            if (!a.body.trim()) return;
            const n = await createNote(session, ders.id);
            a.id = n.id;
            a.revision = n.revision;
            a.title = ders.title;
            setKayitli(true);
          }
          const body = a.body;
          const r = await saveNote(session, a.id, a.revision, a.title, body);
          a.revision = r.revision;
          a.savedBody = body;
          degisti.current();
        },
        setDurum,
        () => undefined,
      ),
    [session, ders],
  );
  useEffect(() => {
    kapi.current = {
      bekliyor: kayit.pending,
      yaz: kayit.flush,
      metin: () => acik.current.body,
    };
    return () => {
      kapi.current = null;
      void kayit
        .flush()
        .catch(() => undefined)
        .finally(kayit.dispose);
    };
  }, [kapi, kayit]);

  const goster = (n: Note | null) => {
    acik.current = n
      ? {
          id: n.id,
          revision: n.revision,
          title: n.title || ders.title,
          body: n.body,
          savedBody: n.body,
        }
      : { ...BOS };
    setKayitli(!!n);
    setMetin(n?.body ?? "");
    setDurum(null);
  };
  const dene = async (is: () => Promise<void>, ileti: string) => {
    setMesgul(true);
    setHata(null);
    try {
      await is();
    } catch {
      setHata(ileti);
    } finally {
      setMesgul(false);
    }
  };
  const ac = () => {
    if (metin !== null || mesgul) return;
    const ilk = notlar[0];
    void dene(
      async () => goster(ilk ? await openNote(session, ilk.id) : null),
      "Ders notu açılamadı. Bölümü kapatıp yeniden aç.",
    );
  };
  const sil = () =>
    void dene(async () => {
      await kayit.flush();
      const id = acik.current.id;
      if (!id) return;
      await noteAction(session, id, "trash");
      goster(null);
      setSilinen(id);
      degisti.current();
    }, "Not silinemedi. Yeniden dene.");
  const geriAl = (id: string) =>
    void dene(async () => {
      await noteAction(session, id, "restore");
      goster(await openNote(session, id));
      setSilinen(null);
      degisti.current();
    }, "Not geri alınamadı. Not defterindeki çöp kutusuna bak.");

  return (
    <details
      className="pb-lesson-details pb-ders-notu"
      onToggle={(e) => e.currentTarget.open && ac()}
    >
      <summary>
        {notlar.length || kayitli ? "Ders notum · notun var" : "Ders notum"}
      </summary>
      {hata && (
        <p className="pb-notice pb-notice-warn" role="alert">
          {hata}
        </p>
      )}
      {silinen && (
        <p className="pb-notice" role="status">
          Not çöp kutusuna taşındı.{" "}
          <button
            type="button"
            className="pb-button"
            disabled={mesgul}
            onClick={() => geriAl(silinen)}
          >
            Geri al
          </button>
        </p>
      )}
      {metin !== null && (
        <>
          <textarea
            className="pb-ders-notu-metin"
            aria-label={`Ders notu: ${ders.title}`}
            placeholder="Bu dersle ilgili kendi notunu yaz…"
            spellCheck={false}
            rows={6}
            maxLength={500000}
            readOnly={mesgul}
            value={metin}
            onChange={(e) => {
              setMetin(e.target.value);
              setSilinen(null);
              acik.current.body = e.target.value;
              kayit.change();
            }}
          />
          <div className="pb-ex-actions">
            <span role="status" className="pb-lesson-summary">
              {durum === "Kaydedilemedi"
                ? "Kaydedilemedi. Notun ekranda duruyor."
                : (durum ?? "Yazdıkça kendiliğinden kaydedilir.")}
            </span>
            {durum === "Kaydedilemedi" && (
              <button
                type="button"
                className="pb-button"
                onClick={() => void kayit.flush().catch(() => undefined)}
              >
                Yeniden dene
              </button>
            )}
            {kayitli && (
              <>
                <button
                  type="button"
                  className="pb-button"
                  onClick={props.onNotDefteri}
                >
                  Not defterinde aç
                </button>
                <button
                  type="button"
                  className="pb-button"
                  disabled={mesgul}
                  onClick={sil}
                >
                  Notu sil
                </button>
              </>
            )}
          </div>
          {notlar.length > 1 && (
            <p className="pb-lesson-summary">
              {`Bu derse bağlı ${notlar.length} not var; burada en son düzenlediğin görünür. Diğerleri not defterinde.`}
            </p>
          )}
          <p className="pb-lesson-summary">
            Not yalnız bu profilde, bu bilgisayarda saklanır; şifreli değildir.
          </p>
        </>
      )}
    </details>
  );
}
