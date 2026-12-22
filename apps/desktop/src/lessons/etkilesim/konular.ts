import { ASM_KONULARI } from "./asm.ts";
import { CPP_KONULARI } from "./cpp.ts";
import type { KonuId } from "./dersler.ts";
import { SQL_KONULARI } from "./sql.ts";
import type { Konu } from "./tip.ts";

export const KONULAR: Record<KonuId, Konu<unknown>> = {
  ...CPP_KONULARI,
  ...ASM_KONULARI,
  ...SQL_KONULARI,
};
