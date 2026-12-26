; SI kaynağı, DI hedefi gösterir; ikisi birlikte ilerler.
org 100h
    mov ax, 0
    mov si, kaynak
    mov di, hedef
    mov al, [si]
    mov [di], al
    inc si
    inc di
    mov al, [si]
    mov [di], al
    mov bx, [hedef]    ; BL = 5, BH = 8
    hlt
kaynak: db 5, 8
hedef:  db 0, 0, 0
