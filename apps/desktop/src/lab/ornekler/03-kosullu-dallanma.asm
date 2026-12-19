; Koşullu dallanma: CMP bayrakları ayarlar, Jcc bayraklara göre atlar.
org 100h
    mov ax, 7
    mov bx, 9
    cmp ax, bx         ; AX - BX hesaplanır, sonuç saklanmaz
    jl kucuk           ; işaretli karşılaştırma: 7 < 9 ise atla
    mov dx, 2          ; AX >= BX
    jmp ikinci
kucuk:
    mov dx, 1          ; AX < BX
ikinci:
    cmp ax, 7
    jne farkli         ; eşit değilse atla
    mov cx, 1          ; AX = 7
    jmp son
farkli:
    mov cx, 0
son:
    hlt
