; Sıralama: beş baytı küçükten büyüğe dizer. Komşular ters sıradaysa yerleri değişir.
org 100h
    mov dx, 4          ; en çok eleman sayısı - 1 tur
tur:
    mov si, dizi
    mov cx, dx         ; her turda bir karşılaştırma eksilir
karsilastir:
    mov al, [si]
    cmp al, [si+1]
    jbe siradaki       ; sıra doğruysa dokunma
    xchg al, [si+1]
    mov [si], al
siradaki:
    inc si
    loop karsilastir
    dec dx
    jnz tur
    mov ax, [dizi]     ; AL = 2, AH = 4 (düşük bayt önce)
    mov bl, [dizi+4]
    mov bh, 0
    hlt                ; dizi: 2, 4, 5, 7, 9
dizi: db 9, 4, 7, 2, 5
