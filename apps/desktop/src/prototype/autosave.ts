export type SaveStatus =
  "Değişiklik var" | "Kaydediliyor" | "Kaydedildi" | "Kaydedilemedi";

// Tek yazıcı. Zamanlayıcılar yalnız değişiklikle kurulur. Yazma sırasında
// yeni olay gelirse eski yanıt hiçbir zaman yeni metni kaydedildi göstermez.
export function createAutosave(
  write: () => Promise<void>,
  status: (value: SaveStatus) => void,
  failed: () => void,
) {
  let idle: ReturnType<typeof setTimeout> | undefined;
  let deadline: ReturnType<typeof setTimeout> | undefined;
  let writing: Promise<void> | undefined;
  let dirty = false;
  let disposed = false;
  function stop() {
    clearTimeout(idle);
    clearTimeout(deadline);
    idle = deadline = undefined;
  }
  async function flush(drain = true): Promise<void> {
    while (!disposed && (dirty || writing)) {
      const starting = !writing;
      if (!writing) {
        stop();
        dirty = false;
        status("Kaydediliyor");
        writing = Promise.resolve()
          .then(write)
          .then(
            () => {
              if (!disposed) status(dirty ? "Değişiklik var" : "Kaydedildi");
            },
            (e: unknown) => {
              dirty = true;
              stop();
              if (!disposed) status("Kaydedilemedi");
              throw e;
            },
          )
          .finally(() => {
            writing = undefined;
          });
      }
      await writing;
      // Arka plandaki yanıt, sonraki tuşun bekleme süresini kısaltmaz.
      if (!drain && starting) return;
    }
  }
  const run = () => void flush(false).catch(failed);
  return {
    flush,
    change() {
      if (disposed) return;
      if (!dirty) status("Değişiklik var");
      dirty = true;
      clearTimeout(idle);
      idle = setTimeout(run, 750);
      deadline ??= setTimeout(run, 5000);
    },
    pending: () => dirty || !!writing,
    dispose() {
      disposed = true;
      stop();
    },
  };
}

export function preserveLines(text: string, previous: string) {
  const lf = text.replace(/\r\n?/g, "\n");
  if (!previous.includes("\r")) return lf;
  if (previous.replace(/\r\n?/g, "\n") === lf) return previous;
  const breaks = previous.match(/\r\n?|\n/g) ?? [];
  let i = 0;
  return lf.replace(/\n/g, () => breaks[i++] ?? breaks[0] ?? "\n");
}
