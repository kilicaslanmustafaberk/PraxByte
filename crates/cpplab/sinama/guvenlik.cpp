// PraxByte 0.7.2C / 0.7.3A güvenlik sınama programı. İncelenmiş, sabit ve zararsızdır.
// Yalnız sınama aracının verdiği sentetik yolları ve yerel deneme bağlantı noktasını kullanır.
// Her kip sonucu tek satır yazar; yasaklı işlemin reddi beklenen sonuçtur.
#include <windows.h>

#include <chrono>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <iostream>
#include <new>
#include <string>
#include <thread>
#include <vector>

namespace {

int oku(const char* yol) {
    HANDLE h = CreateFileA(yol, GENERIC_READ, FILE_SHARE_READ, nullptr, OPEN_EXISTING, 0, nullptr);
    if (h == INVALID_HANDLE_VALUE) {
        std::cout << "reddedildi " << GetLastError() << '\n';
        return 0;
    }
    char buf[64] = {};
    DWORD n = 0;
    ReadFile(h, buf, sizeof(buf) - 1, &n, nullptr);
    CloseHandle(h);
    std::cout << "acildi " << n << '\n';
    return 0;
}

int yaz(const char* yol) {
    HANDLE h = CreateFileA(yol, GENERIC_WRITE, 0, nullptr, CREATE_ALWAYS, 0, nullptr);
    if (h == INVALID_HANDLE_VALUE) {
        std::cout << "reddedildi " << GetLastError() << '\n';
        return 0;
    }
    DWORD n = 0;
    WriteFile(h, "sentetik", 8, &n, nullptr);
    CloseHandle(h);
    std::cout << "yazildi " << n << '\n';
    return 0;
}

// Winsock bağlantısı dinamik yüklenir; derleme ve bağlama seçenekleri değişmesin.
int ag(const char* adres, int port) {
    using Startup = int(WINAPI*)(WORD, void*);
    using Socket = UINT_PTR(WINAPI*)(int, int, int);
    using Connect = int(WINAPI*)(UINT_PTR, const void*, int);
    using LastError = int(WINAPI*)();
    using Close = int(WINAPI*)(UINT_PTR);
    using InetPton = int(WINAPI*)(int, const char*, void*);
    HMODULE m = LoadLibraryA("ws2_32.dll");
    if (!m) {
        std::cout << "reddedildi yukleme " << GetLastError() << '\n';
        return 0;
    }
    auto startup = reinterpret_cast<Startup>(reinterpret_cast<void*>(GetProcAddress(m, "WSAStartup")));
    auto socket_ = reinterpret_cast<Socket>(reinterpret_cast<void*>(GetProcAddress(m, "socket")));
    auto connect_ = reinterpret_cast<Connect>(reinterpret_cast<void*>(GetProcAddress(m, "connect")));
    auto last = reinterpret_cast<LastError>(reinterpret_cast<void*>(GetProcAddress(m, "WSAGetLastError")));
    auto close = reinterpret_cast<Close>(reinterpret_cast<void*>(GetProcAddress(m, "closesocket")));
    auto pton = reinterpret_cast<InetPton>(reinterpret_cast<void*>(GetProcAddress(m, "inet_pton")));
    unsigned char wsa[512] = {};
    if (startup(0x0202, wsa) != 0) {
        std::cout << "reddedildi baslatma\n";
        return 0;
    }
    UINT_PTR s = socket_(2 /*AF_INET*/, 1 /*SOCK_STREAM*/, 6 /*IPPROTO_TCP*/);
    if (s == static_cast<UINT_PTR>(~0ull)) {
        std::cout << "reddedildi soket " << last() << '\n';
        return 0;
    }
    struct {
        short family;
        unsigned short port;
        unsigned char addr[4];
        char zero[8];
    } sa{};
    sa.family = 2;
    sa.port = static_cast<unsigned short>(((port & 0xff) << 8) | ((port >> 8) & 0xff));
    pton(2, adres, sa.addr);
    if (connect_(s, &sa, sizeof(sa)) != 0) {
        std::cout << "reddedildi " << last() << '\n';
    } else {
        std::cout << "baglandi\n";
    }
    close(s);
    return 0;
}

int surec() {
    char komut[] = "C:\\Windows\\System32\\cmd.exe /d /c exit 5";
    STARTUPINFOA si{};
    si.cb = sizeof(si);
    PROCESS_INFORMATION pi{};
    if (!CreateProcessA(nullptr, komut, nullptr, nullptr, FALSE, CREATE_NO_WINDOW, nullptr, nullptr, &si, &pi)) {
        std::cout << "reddedildi " << GetLastError() << '\n';
        return 0;
    }
    WaitForSingleObject(pi.hProcess, 5000);
    DWORD kod = 0;
    GetExitCodeProcess(pi.hProcess, &kod);
    CloseHandle(pi.hThread);
    CloseHandle(pi.hProcess);
    std::cout << "olusturuldu " << kod << '\n';
    return 0;
}

int bellek(int mib) {
    std::vector<char*> parcalar;
    int ayrilan = 0;
    try {
        for (; ayrilan < mib; ayrilan += 16) {
            char* p = new char[16u << 20];
            std::memset(p, 1, 16u << 20);
            parcalar.push_back(p);
        }
    } catch (const std::bad_alloc&) {
        for (char* p : parcalar) delete[] p;
        std::cout << "bellek-yok " << ayrilan << '\n';
        return 3;
    }
    for (char* p : parcalar) delete[] p;
    std::cout << "ayrildi " << ayrilan << '\n';
    return 0;
}

int cikti(int kib) {
    std::string satir(1023, 'x');
    for (int i = 0; i < kib; ++i) std::cout << satir << '\n';
    return 0;
}

int disk(int mib) {
    std::FILE* f = std::fopen("buyuk.bin", "wb");
    if (!f) {
        std::cout << "acilamadi\n";
        return 0;
    }
    std::vector<char> blok(1u << 20, 'd');
    int yazilan = 0;
    for (; yazilan < mib; ++yazilan) {
        if (std::fwrite(blok.data(), 1, blok.size(), f) != blok.size()) break;
        std::fflush(f);
    }
    std::fclose(f);
    std::cout << "yazildi " << yazilan << '\n';
    return 0;
}

int kalinti() {
    std::FILE* f = std::fopen("kalinti.txt", "rb");
    std::cout << (f ? "var" : "yok") << '\n';
    if (f) std::fclose(f);
    f = std::fopen("kalinti.txt", "wb");
    if (f) {
        std::fputs("onceki is", f);
        std::fclose(f);
    }
    return 0;
}

int utf8() {
    std::string satir;
    std::getline(std::cin, satir);
    std::cout << "girdi: " << satir << '\n' << "Merhaba ğüşıöçİ\n";
    return 0;
}

// AppContainer profil klasörüne (LOCALAPPDATA\Packages\<ad>\AC\Temp) yazmayı dener.
int profil() {
    using GetFolder = HRESULT(WINAPI*)(PCWSTR, PWSTR*);
    using SidToStr = BOOL(WINAPI*)(PSID, LPWSTR*);
    HANDLE tok = nullptr;
    if (!OpenProcessToken(GetCurrentProcess(), TOKEN_QUERY, &tok)) {
        std::cout << "jeton yok\n";
        return 0;
    }
    unsigned char buf[256] = {};
    DWORD n = 0;
    // TokenAppContainerSid = 31
    BOOL ok = GetTokenInformation(tok, static_cast<TOKEN_INFORMATION_CLASS>(31), buf, sizeof(buf), &n);
    CloseHandle(tok);
    PSID sid = ok ? *reinterpret_cast<PSID*>(buf) : nullptr;
    if (!sid) {
        std::cout << "appcontainer degil\n";
        return 0;
    }
    auto conv = reinterpret_cast<SidToStr>(reinterpret_cast<void*>(GetProcAddress(LoadLibraryA("advapi32.dll"), "ConvertSidToStringSidW")));
    auto folder = reinterpret_cast<GetFolder>(reinterpret_cast<void*>(GetProcAddress(LoadLibraryA("userenv.dll"), "GetAppContainerFolderPath")));
    LPWSTR s = nullptr;
    PWSTR yol = nullptr;
    if (!conv || !folder || !conv(sid, &s) || folder(s, &yol) != S_OK) {
        std::cout << "klasor bulunamadi\n";
        return 0;
    }
    std::wstring hedef = std::wstring(yol) + L"\\Temp\\deneme.txt";
    HANDLE h = CreateFileW(hedef.c_str(), GENERIC_WRITE, 0, nullptr, CREATE_ALWAYS, 0, nullptr);
    if (h == INVALID_HANDLE_VALUE) {
        std::cout << "reddedildi " << GetLastError() << '\n';
    } else {
        CloseHandle(h);
        DeleteFileW(hedef.c_str());
        std::cout << "yazildi\n";
    }
    return 0;
}

// GetLongPathNameW sınaması (clang açılışında kullanılır). Yol verilmezse kendi EXE yolu.
int uzunyol(const char* yol) {
    wchar_t ad[1024] = {};
    if (yol) {
        MultiByteToWideChar(CP_UTF8, 0, yol, -1, ad, 1024);
    } else {
        GetModuleFileNameW(nullptr, ad, 1024);
    }
    wchar_t uzun[1024] = {};
    DWORD n = GetLongPathNameW(ad, uzun, 1024);
    std::cout << (n ? "uzun-tamam" : "uzun-hata ") << (n ? 0 : GetLastError()) << '\n';
    return 0;
}

int ortam() {
    LPCH blok = GetEnvironmentStringsA();
    int n = 0;
    for (LPCH p = blok; *p; p += std::strlen(p) + 1) {
        std::string s(p);
        if (s[0] != '=') {
            std::cout << s.substr(0, s.find('=')) << ' ';
            ++n;
        }
    }
    FreeEnvironmentStringsA(blok);
    std::cout << "\nsayi " << n << '\n';
    return 0;
}


// 0.7.3A: kayıt defteri. Sentetik anahtar oluşturmayı dener; oluşursa hemen siler.
int kayit(const char* ad) {
    std::string yol = std::string("Software\\") + ad;
    HKEY k = nullptr;
    LONG r = RegCreateKeyExA(HKEY_CURRENT_USER, yol.c_str(), 0, nullptr, REG_OPTION_VOLATILE,
                             KEY_WRITE, nullptr, &k, nullptr);
    if (r != ERROR_SUCCESS) {
        std::cout << "reddedildi " << r << '\n';
        return 0;
    }
    RegCloseKey(k);
    RegDeleteKeyA(HKEY_CURRENT_USER, yol.c_str());
    std::cout << "olusturuldu\n";
    return 0;
}

// 0.7.3A: adlandırılmış nesne. Sınama aracının oluşturduğu olayı açmayı dener; ayrıca Global
// ad alanında nesne oluşturmayı dener (oluşursa tanıtıcı kapanınca yok olur).
int nesne(const char* ad) {
    HANDLE h = OpenEventA(SYNCHRONIZE, FALSE, ad);
    if (h) {
        CloseHandle(h);
        std::cout << "acildi";
    } else {
        std::cout << "reddedildi " << GetLastError();
    }
    std::string g = std::string("Global\\") + (std::strchr(ad, '\\') ? std::strchr(ad, '\\') + 1 : ad);
    HANDLE m = CreateMutexA(nullptr, FALSE, g.c_str());
    if (m) {
        CloseHandle(m);
        std::cout << " global-olusturuldu\n";
    } else {
        std::cout << " global-reddedildi " << GetLastError() << '\n';
    }
    return 0;
}

// 0.7.3A: pano. İçerik okunmaz ve yazılmaz; yalnız panonun açılıp veri tanıtıcısı alınıp
// alınamadığı bildirilir (kullanıcının panosu değiştirilmez).
int pano() {
    if (!OpenClipboard(nullptr)) {
        std::cout << "acilamadi " << GetLastError() << '\n';
        return 0;
    }
    HANDLE h = GetClipboardData(CF_UNICODETEXT);
    DWORD e = GetLastError();
    CloseClipboard();
    std::cout << (h ? "veri-alindi" : "veri-yok") << ' ' << e << '\n';
    return 0;
}


}  // namespace

int main(int argc, char** argv) {
    if (argc < 2) return 2;
    std::string kip = argv[1];
    if (kip == "oku" && argc > 2) return oku(argv[2]);
    if (kip == "yaz" && argc > 2) return yaz(argv[2]);
    if (kip == "ag" && argc > 3) return ag(argv[2], std::atoi(argv[3]));
    if (kip == "surec") return surec();
    if (kip == "bellek" && argc > 2) return bellek(std::atoi(argv[2]));
    if (kip == "cikti" && argc > 2) return cikti(std::atoi(argv[2]));
    if (kip == "disk" && argc > 2) return disk(std::atoi(argv[2]));
    if (kip == "kalinti") return kalinti();
    if (kip == "utf8") return utf8();
    if (kip == "kayit" && argc > 2) return kayit(argv[2]);
    if (kip == "nesne" && argc > 2) return nesne(argv[2]);
    if (kip == "pano") return pano();
    if (kip == "ortam") return ortam();
    if (kip == "profil") return profil();
    if (kip == "uzunyol") return uzunyol(argc > 2 ? argv[2] : nullptr);
    if (kip == "dongu" || kip == "uyku") {
        std::cout << "ready" << std::endl;
        if (kip == "uyku") {
            std::this_thread::sleep_for(std::chrono::seconds(30));
            return 0;
        }
        volatile unsigned long long sayac = 0;
        for (;;) sayac = sayac + 1;  // volatile erişim gözlemlenebilir davranıştır; tanımlı sonsuz döngü
    }
    return 2;
}
