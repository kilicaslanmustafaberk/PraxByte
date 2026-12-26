/** Motoru yükler. WebAssembly dosyası uygulamayla gelir; ağdan bir şey indirilmez. */
import variant from "@jitl/quickjs-ng-wasmfile-release-sync";
import {
  newQuickJSWASMModuleFromVariant,
  newVariant,
  type QuickJSWASMModule,
} from "quickjs-emscripten-core";

export const motorYukle = (
  wasmBinary?: () => Promise<ArrayBuffer>,
): Promise<QuickJSWASMModule> =>
  newQuickJSWASMModuleFromVariant(
    wasmBinary ? newVariant(variant, { wasmBinary }) : variant,
  );
