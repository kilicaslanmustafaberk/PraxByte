; Paketli BCD: her dört bit bir onluk basamaktır. 47h burada "kırk yedi" diye okunur.
org 100h
    mov al, 47h
    add al, 38h        ; AL = 7Fh: onluk olarak geçerli değil
    daa                ; düzeltir: AL = 85h, yani 47 + 38 = 85
    mov ah, 0
    hlt                ; AX = 0085h
