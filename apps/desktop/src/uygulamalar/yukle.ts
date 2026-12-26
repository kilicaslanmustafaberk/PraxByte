import type { Uygulama } from "./tip";

/** Çalışmalar eğitim başına ayrı parçadır; yalnız gerektiğinde yüklenir. */
export const YUKLE: Record<string, () => Promise<{ UYGULAMALAR: Uygulama[] }>> =
  {
    cpp: () => import("./cpp"),
    asm8086: () => import("./asm"),
    tsql: () => import("./sql"),
    javascript: () => import("./js"),
    python: () => import("./python"),
    c: () => import("./c"),
  };
