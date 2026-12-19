; Bellek okuma ve yazma: etiketli bellek hücrelerine yazar ve okur (DS = CS).
org 100h
    mov ax, 1234h
    mov [sayi], ax     ; AX'i sayi adresine yaz (34h 12h, küçük uç sırası)
    mov bl, [bayt]     ; bayt adresinden oku: BL = 41h
    inc byte [bayt]    ; bellekteki baytı bir artır: 42h
    mov cx, [sayi]     ; CX = 1234h
    mov dl, [bayt]     ; DL = 42h
    hlt
sayi: dw 0
bayt: db 41h
