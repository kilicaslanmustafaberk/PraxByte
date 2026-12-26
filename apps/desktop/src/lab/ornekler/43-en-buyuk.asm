; Beş sözcüklük dizinin en büyüğünü AX'te bulur.
org 100h
    mov si, dizi
    mov ax, [si]       ; ilk eleman şimdilik en büyük
    mov cx, 4          ; kalan eleman
tur:
    add si, 2          ; sözcük iki bayttır
    cmp [si], ax
    jbe gec
    mov ax, [si]
gec:
    loop tur
    hlt                ; AX = 300
dizi: dw 120, 45, 300, 90, 210
