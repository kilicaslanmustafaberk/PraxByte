; Koşula bağlı döngü: 48 ile 36'nın en büyük ortak böleni, çıkarma yöntemiyle.
org 100h
    mov ax, 48
    mov bx, 36
tur:
    cmp ax, bx
    je son             ; eşitlenince sonuç bulundu
    jb kucuk
    sub ax, bx         ; AX büyükse AX'ten çıkar
    jmp tur
kucuk:
    sub bx, ax         ; BX büyükse BX'ten çıkar
    jmp tur
son:
    hlt                ; AX = BX = 12
