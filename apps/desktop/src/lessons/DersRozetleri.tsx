import type { DersOzeti } from "./durum";

/** Dersin durumu (0.8.7C). Başlanmamış derste rozet gösterilmez. */
export function DersRozetleri({ o }: { o: DersOzeti | undefined }) {
  if (!o) return null;
  return (
    <span className="pb-lesson-badges">
      {o.durum !== "Başlanmadı" && (
        <span
          className={
            o.durum === "Tamamlandı" ? "pb-badge pb-badge-done" : "pb-badge"
          }
        >
          {o.durum}
        </span>
      )}
      {o.tekrar && (
        <span className="pb-badge pb-badge-warn">Tekrar gerekli</span>
      )}
      {o.yerImi && <span className="pb-badge">Yer imi</span>}
    </span>
  );
}
