; MOV ve yazmaçlar: sabit değerleri yazmaçlara yükler ve yazmaçlar arasında kopyalar.
org 100h
    mov ax, 1234h      ; AX'e sabit değer
    mov bx, ax         ; AX'teki değeri BX'e kopyala (AX değişmez)
    mov cl, 7          ; CX'in alt baytı (CL)
    mov ch, 2          ; CX'in üst baytı (CH): CX = 0207h
    mov dx, cx         ; DX = 0207h
    mov si, 10         ; SI = 10 (0Ah)
    mov di, si         ; DI = 10
    hlt                ; işlemciyi durdur
