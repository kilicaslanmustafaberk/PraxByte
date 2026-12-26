; Parametre geçirme: iki sayı yığına konur, yordam onları BP üzerinden okur.
org 100h
    mov ax, 30
    push ax
    mov ax, 12
    push ax
    call fark
    hlt                ; AX = 18, SP başladığı yerde
fark:
    push bp
    mov bp, sp
    mov ax, [bp+6]     ; ilk konan: 30
    sub ax, [bp+4]     ; ikinci konan: 12
    pop bp
    ret 4              ; dönüşte iki parametreyi de yığından atar
