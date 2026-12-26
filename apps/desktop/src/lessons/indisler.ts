import { cev } from "../dil/index.ts";
/** Eleman sayısına göre geçerli indislerin okunuşu. */
export const gecerliIndisler = (n: number): string =>
  n <= 0
    ? cev("hiçbiri")
    : n === 1
      ? "0"
      : n === 2
        ? cev("0 ve 1")
        : n === 3
          ? cev("0, 1 ve 2")
          : cev("0 ile {0} arası", n - 1);
