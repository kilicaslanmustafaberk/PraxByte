; Bölme: 583 sayısını yüzler, onlar ve birler basamağına ayırır.
org 100h
    mov ax, 583
    mov cl, 100
    div cl             ; AL = 5 (bölüm), AH = 83 (kalan)
    mov bl, al         ; BL = yüzler
    mov al, ah
    mov ah, 0          ; bölünen AX'in tamamıdır; üst baytı temizle
    mov cl, 10
    div cl             ; AL = 8 (onlar), AH = 3 (birler)
    mov dx, ax         ; DL = onlar, DH = birler
    hlt
