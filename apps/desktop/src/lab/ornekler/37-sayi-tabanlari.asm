; 10, 0Ah ve 1010b aynı sayıdır; yalnız yazılışları farklıdır.
org 100h
    mov ax, 10         ; onluk
    mov bx, 0Ah        ; onaltılık
    mov cx, 1010b      ; ikilik
    sub ax, bx         ; fark 0
    sub bx, cx         ; fark 0
    hlt                ; AX = 0, BX = 0, CX = 10
