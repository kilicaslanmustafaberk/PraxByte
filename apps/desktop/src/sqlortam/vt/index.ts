import type { OrtamVt } from "../turler.ts";
import { eticaret } from "./eticaret.ts";
import { kargo } from "./kargo.ts";
import { kutuphane } from "./kutuphane.ts";
import { market } from "./market.ts";
import { otel } from "./otel.ts";
import { personel } from "./personel.ts";
import { restoran } from "./restoran.ts";
import { servis } from "./servis.ts";
import { spor } from "./spor.ts";
import { universite } from "./universite.ts";

/** Çalışma ortamının örnek veritabanları. Kişiler, markalar ve telefonlar uydurmadır. */
export const ORTAM_VT: readonly OrtamVt[] = [
  universite,
  kutuphane,
  eticaret,
  market,
  kargo,
  otel,
  spor,
  personel,
  restoran,
  servis,
];
