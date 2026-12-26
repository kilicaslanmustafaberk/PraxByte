; AX tek bir sözcüktür; AH üst, AL alt baytıdır.
org 100h
    mov ax, 1234h
    mov bl, ah         ; BL = 12h
    mov bh, al         ; BH = 34h
    mov al, 0          ; yalnız alt yarı silinir
    hlt                ; AX = 1200h, BX = 3412h
