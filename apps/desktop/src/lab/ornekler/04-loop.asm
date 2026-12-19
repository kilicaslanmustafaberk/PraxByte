; LOOP: CX'i bir azaltır, CX sıfır değilse etikete döner. 1'den 10'a kadar toplar.
org 100h
    mov cx, 10         ; tekrar sayısı
    xor ax, ax         ; AX = 0 (toplam)
topla:
    add ax, cx         ; AX = AX + CX
    loop topla         ; CX = CX - 1; CX != 0 ise topla'ya dön
    hlt                ; AX = 55 (37h)
