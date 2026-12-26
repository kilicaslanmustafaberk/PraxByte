; Veri tanımı: DW ile yazılan 1234h bellekte önce 34h, sonra 12h olarak durur.
org 100h
    mov al, [sayi]     ; AL = 34h (düşük bayt)
    mov ah, [sayi+1]   ; AH = 12h (yüksek bayt)
    mov bx, [harfler]  ; BL = 'A' (41h), BH = 'B' (42h)
    mov cl, [bosluk+2] ; TIMES ile yazılan üçüncü bayt
    mov ch, 0
    hlt                ; AX = 1234h, BX = 4241h, CX = 7
sayi:    dw 1234h
harfler: db "AB"
bosluk:  times 4 db 7
