; NEG: sayının işaretini çevirir. Sayı negatifse mutlak değeri bulunur.
org 100h
    mov ax, -25        ; FFE7h
    cmp ax, 0
    jge son            ; zaten sıfır ya da pozitifse dokunma
    neg ax             ; AX = 0 - AX
son:
    hlt                ; AX = 25
