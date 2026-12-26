; Harfleri yığına koyar, ters sırayla geri alıp yerine yazar.
org 100h
    cld
    mov si, metin
    mov cx, 4
    call cevir
    mov ax, [metin]    ; 'D' ve 'C'
    mov bx, [metin+2]  ; 'B' ve 'A'
    hlt
cevir:
    mov dx, cx         ; harf sayısını sakla
    mov di, si
itele:
    lodsb
    push ax
    loop itele
    mov cx, dx
cek:
    pop ax
    stosb
    loop cek
    ret
metin: db "ABCD"
