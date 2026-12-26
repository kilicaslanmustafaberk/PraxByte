; Metnin uzunluğunu elle saymak yerine çeviriciye hesaplatır.
; $ "şu anki adres" demektir; $ - metin, metnin başından buraya kadarki bayt sayısıdır.
org 100h
    mov cx, BOY        ; 5
    mov bx, ADET       ; 3
    mov si, dizi
    mov ax, 0
topla:
    add ax, [si]
    add si, 2
    dec bx
    jnz topla
    hlt                ; CX = 5, AX = 60
metin: db "kalem"
BOY   equ $ - metin
dizi:  dw 10, 20, 30
ADET  equ ($ - dizi) / 2
