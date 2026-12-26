import { useEffect, useState } from "react";
import { cev } from "../dil";
import { type LabHata, LabServisi, type LabYanit } from "../lab/api";
import type { SessionKey } from "../profile/api";
import { Dialog } from "../ui/Dialog";

export default function LessonLab({
  source,
  title,
  session,
  close,
}: {
  source: string;
  title: string;
  session: SessionKey;
  close: () => void;
}) {
  const [lab] = useState(() => new LabServisi());
  const [code, edit] = useState(source);
  const [state, show] = useState<LabYanit | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, fail] = useState("");
  const [life] = useState(() => ({ closed: false }));
  useEffect(() => {
    life.closed = false;
    return () => {
      life.closed = true;
      void lab.kapat().catch(() => {});
    };
  }, [lab, life]);
  async function act(action: "build" | "run" | "step") {
    setBusy(true);
    fail("");
    try {
      if (action === "build") {
        show(null);
        if (!lab.oturum) await lab.ac(session);
        if (life.closed) {
          await lab.kapat();
          return;
        }
        await lab.derle(code);
      } else if (action === "run")
        await (state?.asama === "duraklatildi" ? lab.devam() : lab.calistir());
      else await lab.stepInto();
      let y = await lab.yazmaclar();
      while (y.asama === "calisiyor" && lab.oturum) {
        await new Promise((r) => setTimeout(r, 100));
        y = await lab.yazmaclar();
      }
      show(y);
    } catch (e) {
      const h = e as LabHata;
      fail(
        h.tanilar?.map((t) => t.mesaj).join(" ") ||
          h.mesaj ||
          cev("İşlem tamamlanamadı."),
      );
      show(null);
    } finally {
      setBusy(false);
    }
  }
  const g = state?.veri.tur === "gorunum" ? state.veri : null;
  const disabled = busy || !g || state?.asama === "bitti";
  function leave() {
    void lab.kapat().catch(() => {});
    close();
  }
  return (
    <Dialog titleId="lesson-lab" className="lesson-lab" onClose={leave}>
      <h2 id="lesson-lab">
        {title} {cev("· Assembly laboratuvarı")}
      </h2>
      <p>
        {cev(
          "NASM 3.02 · MartyPC 8086 · Geçici kopya. Derse dönünce değişiklikler silinir. ORG ve HLT eklendi. Adresler ders modelinden farklı olabilir.",
        )}
      </p>
      <textarea
        aria-label={cev("Ders kodu")}
        spellCheck={false}
        value={code}
        readOnly={busy}
        onChange={(e) => {
          edit(e.target.value);
          show(null);
          fail("");
        }}
      />
      <div className="pb-actions">
        <button
          type="button"
          className="pb-button pb-button-primary"
          disabled={busy}
          onClick={() => void act("build")}
        >
          {cev("Derle")}
        </button>
        <button
          type="button"
          className="pb-button"
          disabled={disabled}
          onClick={() => void act("step")}
        >
          {cev("Tek adım")}
        </button>
        <button
          type="button"
          className="pb-button"
          disabled={disabled}
          onClick={() => void act("run")}
        >
          {cev("Çalıştır")}
        </button>
        <button type="button" className="pb-button" onClick={leave}>
          {cev("Derse dön")}
        </button>
      </div>
      <p role="status">
        {busy
          ? cev("İşlem sürüyor…")
          : error ||
            state?.neden?.aciklama ||
            (g ? cev("Hazır") : cev("Derlemek için Derle’ye bas."))}
      </p>
      {g && (
        <>
          <p>
            {cev("Adım")} {g.adim} {cev("· Sıradaki satır")}{" "}
            {state?.asama === "bitti" ? "—" : g.satir}
          </p>
          <code>
            {Object.entries(g.yazmaclar)
              .filter(([, v]) => typeof v === "number")
              .map(
                ([k, v]) =>
                  k.toUpperCase() +
                  " " +
                  Number(v).toString(16).toUpperCase().padStart(4, "0") +
                  "h",
              )
              .join(" · ")}
          </code>
        </>
      )}
    </Dialog>
  );
}
