/**
 * Doğru olduğu hâlde WASI ortamında farklı davranan ders programları: { program: RegExp, neden }.
 * `program`, "ders / bölüm" metniyle eşleşir. Yalnız gerçek ortam farkı yazılır; ders hatası
 * burada gizlenmez. 0.7.10A ölçümünde böyle bir program yoktur. Programlarda görünmeyen farklar
 * (pointer ve size_t 4 bayt, wchar_t 4 bayt, std::thread yok) 0076 raporundadır.
 */
export const WASI_FARKLARI = [];
