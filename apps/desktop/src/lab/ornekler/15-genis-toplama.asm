; Geniş toplama: 70000 + 80000. Sayılar 16 bite sığmaz; iki sözcük hâlinde toplanır.
org 100h
    mov ax, 1170h      ; 70000 = 0001:1170h, düşük sözcük
    mov dx, 0001h      ; yüksek sözcük
    mov bx, 3880h      ; 80000 = 0001:3880h
    mov cx, 0001h
    add ax, bx         ; önce düşük sözcükler, elde CF'de kalır
    adc dx, cx         ; sonra yüksek sözcükler ve elde
    hlt                ; DX:AX = 0002:49F0h = 150000
