; Aralık denetimi: yalnız 'a'-'z' arasındaki harfleri büyütür. Metin 0 baytıyla biter.
org 100h
    mov si, metin
    mov dx, 0          ; değişen harf sayısı
sonraki:
    mov al, [si]
    cmp al, 0
    je son
    cmp al, 'a'
    jb gec
    cmp al, 'z'
    ja gec
    sub al, 20h        ; ASCII'de büyük harf 20h öncedir
    mov [si], al
    inc dx
gec:
    inc si
    jmp sonraki
son:
    mov ax, [metin]    ; AL = 'K', AH = 'O'
    hlt                ; DX = 2, metin "KOD 86"
metin: db "kOd 86", 0
