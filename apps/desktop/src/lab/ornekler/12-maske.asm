; Maske: bir bayttaki sekiz ayrı ayarı tek tek açar, kapatır ve tersine çevirir.
org 100h
    mov al, 00000011b
    or al, 00000100b   ; bit 2'yi aç:            00000111
    and al, 11111110b  ; bit 0'ı kapat:          00000110
    xor al, 00000010b  ; bit 1'i tersine çevir:  00000100
    test al, 00000100b ; bit 2 açık mı? AL değişmez
    mov bx, 0
    jz son             ; ZF = 1 ise bit kapalıdır
    mov bx, 1
son:
    hlt                ; AL = 4, BX = 1
