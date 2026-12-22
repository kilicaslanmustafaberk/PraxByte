import { useEffect, useState } from "react";
import { CATALOG } from "../lessons/catalog";
import { type OgrenmeDurumu, sonDersler } from "../lessons/durum";
import type { SessionKey } from "../profile/api";
import { listProjects, type ProjectSummary } from "../projects/api";
import { projectMeta } from "../projects/catalog";
import type { EgitimBolumu } from "../session";

const DILLER = [...new Map(CATALOG.map((l) => [l.course.id, l.course.title]))];

/** Ana sayfadaki çalışma özeti (0.8.7C). Kayıt yoksa hiç gösterilmez. */
export default function CalismaOzeti(props: {
  session: SessionKey;
  durum: OgrenmeDurumu;
  onBolum: (b: EgitimBolumu) => void;
  onProje: (id: string) => void;
}) {
  const { durum } = props;
  const [projeler, setProjeler] = useState<ProjectSummary[]>([]);
  useEffect(() => {
    listProjects(props.session).then(setProjeler, () => setProjeler([]));
  }, [props.session]);
  const son = sonDersler(durum).find((a) =>
    CATALOG.some((l) => l.id === a.lessonId),
  );
  const ders = CATALOG.find((l) => l.id === son?.lessonId);
  const proje = projeler
    .filter((p) => p.status === "devam" && projectMeta(p.projectId))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
  const tamam = new Set(
    durum.progress.filter((p) => p.completed).map((p) => p.lessonId),
  );
  const yanlis = durum.history.filter((h) => !h.lastOk).length;
  if (!ders && !proje && !durum.history.length && !tamam.size) return null;
  return (
    <section className="pb-card pb-calisma" aria-labelledby="pb-calisma-baslik">
      <h2 id="pb-calisma-baslik">Çalışma özetin</h2>
      <dl>
        {ders && (
          <div>
            <dt>Son ders</dt>
            <dd>
              {`${ders.course.title} · ${ders.title}`}
              {son?.section && ` · ${son.section}`}
            </dd>
          </div>
        )}
        {proje && (
          <div>
            <dt>Devam eden proje</dt>
            <dd>
              {projectMeta(proje.projectId)?.title}{" "}
              <button
                type="button"
                className="pb-button"
                onClick={() => props.onProje(proje.projectId)}
              >
                Projeyi aç
              </button>
            </dd>
          </div>
        )}
        <div>
          <dt>Sorular</dt>
          <dd>{`${durum.history.length} yanıtlandı, ${yanlis} hâlâ yanlış`}</dd>
        </div>
        {DILLER.map(([id, ad]) => {
          const hepsi = CATALOG.filter((l) => l.course.id === id);
          const n = hepsi.filter((l) => tamam.has(l.id)).length;
          return (
            <div key={id}>
              <dt>{ad}</dt>
              <dd>
                <progress
                  max={hepsi.length}
                  value={n}
                  aria-label={`${ad} tamamlanan ders`}
                />
                {`${n} / ${hepsi.length} ders`}
              </dd>
            </div>
          );
        })}
      </dl>
      <div className="pb-actions">
        <button
          type="button"
          className="pb-button"
          onClick={() => props.onBolum("pratik")}
        >
          Karışık pratik
        </button>
        <button
          type="button"
          className="pb-button"
          onClick={() => props.onBolum("yanlislar")}
        >
          Yanlışlarım
        </button>
        <button
          type="button"
          className="pb-button"
          onClick={() => props.onBolum("ilerleme")}
        >
          İlerleme
        </button>
      </div>
    </section>
  );
}
