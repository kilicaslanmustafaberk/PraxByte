; Kaydırma: SHL iki ile çarpar. 10 ile çarpmak için x * 10 = (x * 4 + x) * 2 kullanılır.
org 100h
    mov ax, 37
    mov bx, ax         ; asıl sayı toplamada yeniden gerekecek
    mov cl, 2
    shl ax, cl         ; AX = 148 (x 4)
    add ax, bx         ; AX = 185 (x 5)
    shl ax, 1          ; AX = 370 (x 10)
    mov dx, -8
    sar dx, 1          ; işaret korunur: DX = -4 (FFFCh)
    hlt
