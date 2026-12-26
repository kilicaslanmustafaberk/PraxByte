; Çarpma: MUL sonucu iki kat geniş yazar. Bayt çarpımı AX'e, sözcük çarpımı DX:AX'e gider.
org 100h
    mov al, 200
    mov bl, 3
    mul bl             ; AX = 200 x 3 = 600 (0258h)
    mov si, ax         ; ilk sonucu sakla
    mov ax, 300
    mov cx, 400
    mul cx             ; DX:AX = 120000: DX = 1, AX = D4C0h, CF = 1
    hlt
