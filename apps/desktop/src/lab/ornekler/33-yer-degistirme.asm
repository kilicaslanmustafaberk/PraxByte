; XCHG: iki değeri üçüncü bir yazmaca gerek kalmadan değiştirir.
org 100h
    mov ax, 1111h
    mov bx, 2222h
    xchg ax, bx        ; AX = 2222h, BX = 1111h
    xchg al, [veri]    ; yazmaç ile bellek de olur
    mov cl, [veri]     ; CL = 22h: AL'nin eski değeri
    mov ch, 0
    hlt                ; AX = 2299h, BX = 1111h, CX = 22h
veri: db 99h
