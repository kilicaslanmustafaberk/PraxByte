; Döndürme: bir bayttaki 1'leri sayar. ROL en üst biti CF'ye koyar, ADC onu sayaca ekler.
org 100h
    mov al, 10110010b
    mov bx, 0
    mov cx, 8
tur:
    rol al, 1
    adc bx, 0          ; BX = BX + CF
    loop tur
    hlt                ; BX = 4, AL sekiz döndürme sonunda eski değerinde
