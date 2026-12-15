; Bir dizideki baytları toplar ve sonucu TOPLAM değişkenine yazar.
; Yalnız 8086 komutları kullanılır (MASM/TASM sözdizimi, .COM programı).
        ORG 100h

BASLA:
        MOV  SI, OFFSET DIZI   ; SI: dizinin başlangıç adresi
        MOV  CX, 5             ; CX: kalan eleman sayısı
        XOR  AX, AX            ; AX: ara toplam, sıfırla
DONGU:
        MOV  BL, [SI]          ; Sıradaki baytı BL'ye al
        XOR  BH, BH            ; BX = BL (üst bayt sıfır)
        ADD  AX, BX            ; Ara toplama ekle
        INC  SI                ; Sonraki elemana geç
        LOOP DONGU             ; CX azalt, sıfır değilse tekrarla
        MOV  [TOPLAM], AX      ; Sonucu belleğe yaz
        MOV  AH, 4Ch           ; DOS: programı sonlandır
        INT  21h

DIZI    DB 12, 7, 30, 5, 1     ; Toplanacak baytlar
TOPLAM  DW 0                   ; Sonuç (55)
