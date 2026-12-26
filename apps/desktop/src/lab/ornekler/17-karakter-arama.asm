; Metinde arama: '@' karakterinin kaçıncı sırada olduğunu bulur (saymaya 0'dan başlanır).
org 100h
    cld
    mov di, metin
    mov al, '@'
    mov cx, 8          ; metnin uzunluğu
    mov bx, 0FFFFh     ; bulunmazsa bu değer kalır
    repne scasb        ; eşit değilken ve CX bitmemişken ilerle
    jne son            ; ZF = 0: bütün metne bakıldı, yok
    mov bx, di
    sub bx, metin
    dec bx             ; DI bir ilerlemişti
son:
    hlt                ; BX = 3
metin: db "ada@ornk"
