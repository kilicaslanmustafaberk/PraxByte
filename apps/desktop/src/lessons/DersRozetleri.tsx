import { cev } from "../dil";
import type { DersOzeti } from "./durum";

/** Dersin durumu (0.8.7C). Başlanmamış derste rozet gösterilmez. */
export function DersRozetleri({
  o,
  not,
}: {
  o: DersOzeti | undefined;
  /** Derse bağlı kişisel not var (0.8.10A). */
  not?: boolean;
}) {
  if (!o && !not) return null;
  return (
    <span className="pb-lesson-badges">
      {o && o.durum !== "Başlanmadı" && (
        <span
          className={
            o.durum === "Tamamlandı" ? "pb-badge pb-badge-done" : "pb-badge"
          }
        >
          {o.durum}
        </span>
      )}
      {o?.tekrar && (
        <span className="pb-badge pb-badge-warn">{cev("Tekrar gerekli")}</span>
      )}
      {o?.yerImi && <span className="pb-badge">{cev("Yer imi")}</span>}
      {not && <span className="pb-badge">{cev("Not")}</span>}
    </span>
  );
}
