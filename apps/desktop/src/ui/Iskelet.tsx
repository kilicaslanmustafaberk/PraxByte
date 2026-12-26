import { cev } from "../dil";
/**
 * Uzun süren yüklemede içeriğin geleceği yerleri gösterir (0.9.2). `ustte`: açık ekranın menüsü
 * kalır, yalnız içerik alanı örtülür; durumu App içindeki kalıcı bölge okur.
 */
export function Iskelet({ ad, ustte }: { ad: string; ustte?: boolean }) {
  return (
    <div
      className="pb-iskelet"
      data-ustte={ustte || undefined}
      role={ustte ? undefined : "status"}
      aria-hidden={ustte || undefined}
    >
      <p className="pb-bekle">
        {ad} {cev("açılıyor…")}
      </p>
      <span className="pb-iskelet-satir" />
      <span className="pb-iskelet-kutu" />
      <span className="pb-iskelet-kutu" />
      <span className="pb-iskelet-satir" />
    </div>
  );
}
