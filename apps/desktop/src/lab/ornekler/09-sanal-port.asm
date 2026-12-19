; Sanal portlar: OUT ve IN yalnız laboratuvarın sanal port kaydına gider; gerçek donanıma erişilmez.
org 100h
    mov dx, 60h
    mov al, 41h
    out dx, al         ; 60h portuna 41h yaz
    in al, dx          ; 60h portundan oku (sanal giriş kuyruğu boşsa FFh okunur)
    mov bl, al
    mov al, 5
    out 61h, al        ; doğrudan port adresiyle yaz
    hlt
