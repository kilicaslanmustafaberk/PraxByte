; Toplama ve çıkarma: ADD ve SUB sonuçlarını ve bayrakları izleyin.
org 100h
    mov ax, 10
    mov bx, 5
    add ax, bx         ; AX = 10 + 5 = 15
    sub ax, 3          ; AX = 15 - 3 = 12
    mov cx, 0FFFFh
    add cx, 1          ; CX = 0: taşma olur, CF = 1 ve ZF = 1
    mov dx, 3
    sub dx, 5          ; DX = FFFEh (-2): ödünç alınır, CF = 1 ve SF = 1
    hlt
