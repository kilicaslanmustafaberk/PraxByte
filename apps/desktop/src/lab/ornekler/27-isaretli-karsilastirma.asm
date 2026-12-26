; Aynı bitler iki türlü okunur: FFh işaretsiz 255, işaretli -1'dir.
org 100h
    mov al, 0FFh
    mov bx, 0
    cmp al, 1
    jbe isaretli       ; işaretsiz: 255 <= 1 yanlış, atlamaz
    mov bl, 1          ; "işaretsiz okununca büyük"
isaretli:
    cmp al, 1
    jge son            ; işaretli: -1 >= 1 yanlış, atlamaz
    mov bh, 1          ; "işaretli okununca küçük"
son:
    hlt                ; BX = 0101h: iki sonuç da doğru
