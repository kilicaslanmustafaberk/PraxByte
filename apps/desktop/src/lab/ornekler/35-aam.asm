; AAM: AL'yi 10'a böler. Bölüm AH'ye, kalan AL'ye yazılır.
org 100h
    mov al, 7
    mov bl, 9
    mul bl             ; AX = 63
    aam                ; AH = 6, AL = 3
    add ax, 3030h      ; rakamları karaktere çevir: '6' ve '3'
    hlt                ; AX = 3633h
