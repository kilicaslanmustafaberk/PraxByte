; 8 bitlik eksi sayıyı değeri bozmadan 16 bite taşır.
org 100h
    mov al, -5         ; AL = FBh
    cbw                ; işaret biti AH'ye yayılır: AX = FFFBh
    mov bx, ax
    neg bx             ; işareti çevir: BX = 5
    hlt
