# Görünür masaüstü testlerinin kapısı. Bu testler pencere açar, odağı alır, tuş ve fare gönderir.
# Kullanıcı açıkça izin vermeden hiçbiri başlamaz. "exit" noktayla yüklenen dosyada çağıran betiği
# durdurmaz; bu yüzden hata fırlatılır.
if ($env:PRAXBYTE_GORUNUR_TEST -ne 'izin') {
    $ErrorActionPreference = 'Stop'
    [Console]::OutputEncoding = New-Object Text.UTF8Encoding $false
    throw 'İZİN BEKLİYOR: Bu betik görünür pencere açar ve odağı alır. Çalıştırılmadı. Kullanıcı izin verirse PRAXBYTE_GORUNUR_TEST=izin ile çalışır.'
}
