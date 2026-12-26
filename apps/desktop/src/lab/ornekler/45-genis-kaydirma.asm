; DX:AX içindeki 32 bitlik sayıyı ikiyle çarpar.
org 100h
    mov dx, 1
    mov ax, 0C000h     ; sayı: 0001C000h
    shl ax, 1          ; dışarı çıkan bit CF'ye gider
    rcl dx, 1          ; CF, DX'in altından girer
    hlt                ; DX:AX = 00038000h
