; CALL ve RET: alt yordam çağrısı. CALL dönüş adresini yığına yazar, RET geri alır.
org 100h
    mov ax, 3
    call kare          ; AX = 3 * 3 = 9
    mov bx, ax
    mov ax, 4
    call kare          ; AX = 4 * 4 = 16
    hlt
kare:
    mul ax             ; DX:AX = AX * AX
    ret                ; yığındaki dönüş adresine dön
