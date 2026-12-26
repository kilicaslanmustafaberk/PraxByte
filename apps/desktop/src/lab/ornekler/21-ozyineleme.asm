; Özyineleme: 1'den CX'e kadar olan sayıları kendini çağırarak toplar.
org 100h
    mov ax, 0
    mov cx, 5
    call topla
    hlt                ; AX = 15
topla:
    jcxz bitti         ; bitiş koşulu: CX = 0
    push cx            ; bu düzeyin sayısını sakla
    dec cx
    call topla
    pop cx
    add ax, cx         ; içteki toplam bitti, kendi sayını ekle
bitti:
    ret
