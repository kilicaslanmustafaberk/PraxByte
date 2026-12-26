; Blok kopyalama: REP MOVSB, CX bitene kadar DS:SI'daki baytı ES:DI'ya taşır.
org 100h
    cld                ; adresler artsın
    mov si, kaynak
    mov di, hedef
    mov cx, 5
    rep movsb
    mov al, [hedef]    ; ilk bayt: 'P'
    mov ah, [hedef+4]  ; son bayt: 'B'
    hlt                ; CX = 0, SI ve DI beşer ilerledi
kaynak: db "PRAXB"
hedef:  db 0, 0, 0, 0, 0
