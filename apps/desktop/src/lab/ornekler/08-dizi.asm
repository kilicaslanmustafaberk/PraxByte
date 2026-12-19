; Dizi işlemleri: LODSB ile baytları sırayla okur, toplamı ve en büyük değeri bulur.
org 100h
    cld                ; DF = 0: SI her okumada artar
    mov si, dizi       ; SI dizinin başını gösterir
    mov cx, 5          ; eleman sayısı
    xor bx, bx         ; BL: en büyük değer
    xor dx, dx         ; DL: toplam
oku:
    lodsb              ; AL = [DS:SI], SI = SI + 1
    add dl, al
    cmp al, bl
    jbe sonraki        ; AL <= BL ise atla (işaretsiz)
    mov bl, al         ; yeni en büyük
sonraki:
    loop oku
    hlt                ; DL = 27 (1Bh), BL = 9
dizi: db 4, 9, 2, 7, 5
