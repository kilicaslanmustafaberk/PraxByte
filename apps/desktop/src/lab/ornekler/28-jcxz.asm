; JCXZ: eleman sayısı 0 ise döngüye hiç girilmez. Yoksa LOOP, CX'i 0'dan FFFFh'e düşürür.
org 100h
    mov ax, 0
    mov cx, 0          ; liste boş; 3 yapıp yeniden dene
    jcxz bitti
topla:
    add ax, 10
    loop topla
bitti:
    hlt                ; AX = 0, CX = 0
