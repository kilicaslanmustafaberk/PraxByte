import { cev } from "../dil";

/** 95 → "1 saat 35 dk". */
export const saatDakika = (dk: number) =>
  dk < 60
    ? cev("{0} dk", dk)
    : cev("{0} saat {1} dk", Math.floor(dk / 60), dk % 60);
