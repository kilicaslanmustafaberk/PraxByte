; INC ve DEC bir artırır, bir azaltır; ama CF bayrağını değiştirmez.
org 100h
    mov ax, 0FFFFh
    mov bx, 0FFFFh
    add ax, 1          ; AX = 0, CF = 1
    clc                ; CF'yi temizle
    inc bx             ; BX = 0, CF hâlâ 0
    mov cx, 5
    dec cx             ; CX = 4
    hlt
