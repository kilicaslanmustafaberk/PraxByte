// Bir programı kullanıcının göremediği ayrı bir Windows masaüstü nesnesinde (CreateDesktop) açar.
// Görev Görünümü'ndeki "sanal masaüstü" değildir: buradaki pencere ekrana çizilmez, ön plana
// geçemez ve kullanıcının klavye ile faresini almaz. SwitchDesktop hiç çağrılmaz.
// Pano ve ses ortaktır; bunlar yalıtılmaz.
using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;

public static class GizliMasaustu {
    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    struct STARTUPINFO {
        public int cb; public string r1, desktop, title;
        public int x, y, cx, cy, ccx, ccy, fill, flags; public short show, r2;
        public IntPtr r3, hin, hout, herr;
    }
    [StructLayout(LayoutKind.Sequential)] struct PROCESS_INFORMATION { public IntPtr hp, ht; public int pid, tid; }
    [StructLayout(LayoutKind.Sequential)] struct BASIC {
        public long a, b; public uint limitFlags; public UIntPtr min, max; public uint n; public UIntPtr aff; public uint pri, sch;
    }
    [StructLayout(LayoutKind.Sequential)] struct EXT {
        public BASIC basic; public ulong i1, i2, i3, i4, i5, i6; public UIntPtr m1, m2, m3, m4;
    }
    delegate bool EnumProc(IntPtr h, IntPtr l);
    const string U = "user32.dll", K = "kernel32.dll";
    [DllImport(U, CharSet = CharSet.Unicode, SetLastError = true)] static extern IntPtr CreateDesktopW(string n, IntPtr d, IntPtr m, int f, uint acc, IntPtr sa);
    [DllImport(U)] static extern IntPtr GetThreadDesktop(int tid);
    [DllImport(K)] static extern int GetCurrentThreadId();
    [DllImport(U, SetLastError = true)] static extern bool GetUserObjectSecurity(IntPtr h, ref int bilgi, byte[] sd, int n, out int gerek);
    [DllImport(U, SetLastError = true)] static extern bool SetUserObjectSecurity(IntPtr h, ref int bilgi, byte[] sd);
    [DllImport(U)] static extern bool CloseDesktop(IntPtr h);
    [DllImport(U, SetLastError = true)] static extern bool SetThreadDesktop(IntPtr h);
    [DllImport(U)] static extern bool EnumWindows(EnumProc p, IntPtr l);
    [DllImport(U)] static extern int GetWindowThreadProcessId(IntPtr h, out int pid);
    [DllImport(U)] static extern bool IsWindowVisible(IntPtr h);
    [DllImport(U)] static extern IntPtr GetWindow(IntPtr h, uint c);
    [DllImport(U)] static extern bool PostMessageW(IntPtr h, uint m, IntPtr w, IntPtr l);
    [DllImport(K, CharSet = CharSet.Unicode, SetLastError = true)] static extern bool CreateProcessW(string app, StringBuilder cmd, IntPtr a, IntPtr b, bool inh, uint f, IntPtr env, string cwd, ref STARTUPINFO si, out PROCESS_INFORMATION pi);
    [DllImport(K)] static extern uint ResumeThread(IntPtr h);
    [DllImport(K)] static extern uint WaitForSingleObject(IntPtr h, uint ms);
    [DllImport(K)] static extern bool GetExitCodeProcess(IntPtr h, out uint c);
    [DllImport(K)] static extern bool TerminateProcess(IntPtr h, uint c);
    [DllImport(K, SetLastError = true)] static extern IntPtr CreateJobObjectW(IntPtr a, IntPtr n);
    [DllImport(K, SetLastError = true)] static extern bool AssignProcessToJobObject(IntPtr j, IntPtr p);
    [DllImport(K, SetLastError = true)] static extern bool SetInformationJobObject(IntPtr j, int c, ref EXT e, int n);
    [DllImport(K)] static extern bool QueryInformationJobObject(IntPtr j, int c, IntPtr b, int n, IntPtr r);
    [DllImport(K)] static extern bool TerminateJobObject(IntPtr j, uint c);

    static IntPtr is_;
    static void Yaz(string s) { lock (typeof(GizliMasaustu)) { Console.Out.WriteLine(s); Console.Out.Flush(); } }

    static HashSet<int> Surecler() {
        var s = new HashSet<int>(); int n = 8 + 8 * 512; IntPtr b = Marshal.AllocHGlobal(n);
        try {
            if (QueryInformationJobObject(is_, 3, b, n, IntPtr.Zero)) {
                int adet = Marshal.ReadInt32(b, 4);
                for (int i = 0; i < adet; i++) s.Add((int)Marshal.ReadIntPtr(b, 8 + i * IntPtr.Size));
            }
        } finally { Marshal.FreeHGlobal(b); }
        return s;
    }
    /// Çağıran iş parçacığının masaüstünde, bu işe ait görünür pencere sayısı.
    static List<IntPtr> Pencereler() {
        var s = Surecler(); var l = new List<IntPtr>();
        EnumWindows((h, _) => { int p; GetWindowThreadProcessId(h, out p); if (s.Contains(p) && IsWindowVisible(h)) l.Add(h); return true; }, IntPtr.Zero);
        return l;
    }
    static void Gizlide(IntPtr masa, Action a) {
        var t = new Thread(() => { if (SetThreadDesktop(masa)) a(); else Yaz("HATA SetThreadDesktop " + Marshal.GetLastWin32Error()); });
        t.Start(); t.Join();
    }

    /// Geçici test masaüstüne, normal masaüstünün erişim listesini (DACL) aynen verir. Yoksa AppContainer
    /// içinde açılan C++ öğrenci programı masaüstüne bağlanamaz. Uygulamanın kendi yalıtımı değişmez;
    /// kullanıcının masaüstü yalnız okunur.
    static void IzinleriKopyala(IntPtr masa) {
        int dacl = 4, n; IntPtr asil = GetThreadDesktop(GetCurrentThreadId());
        GetUserObjectSecurity(asil, ref dacl, null, 0, out n);
        var sd = new byte[n];
        if (!GetUserObjectSecurity(asil, ref dacl, sd, n, out n) || !SetUserObjectSecurity(masa, ref dacl, sd)) throw new Win32Exception();
    }

    public static int Calistir(string exe, string argumanlar, string klasor) {
        IntPtr masa = CreateDesktopW("PraxByteTest-" + System.Diagnostics.Process.GetCurrentProcess().Id, IntPtr.Zero, IntPtr.Zero, 0, 0x10000000, IntPtr.Zero);
        if (masa == IntPtr.Zero) throw new Win32Exception();
        IzinleriKopyala(masa);
        is_ = CreateJobObjectW(IntPtr.Zero, IntPtr.Zero);
        var e = new EXT(); e.basic.limitFlags = 0x2000; // KILL_ON_JOB_CLOSE
        if (!SetInformationJobObject(is_, 9, ref e, Marshal.SizeOf(e))) throw new Win32Exception();
        var si = new STARTUPINFO(); si.cb = Marshal.SizeOf(si);
        si.desktop = "WinSta0\\PraxByteTest-" + System.Diagnostics.Process.GetCurrentProcess().Id;
        PROCESS_INFORMATION pi;
        // CREATE_SUSPENDED: süreç, işe bağlanmadan tek komut çalıştırmaz.
        if (!CreateProcessW(exe, new StringBuilder("\"" + exe + "\" " + argumanlar), IntPtr.Zero, IntPtr.Zero, false, 0x4 | 0x08000000, IntPtr.Zero, string.IsNullOrEmpty(klasor) ? null : klasor, ref si, out pi)) throw new Win32Exception();
        if (!AssignProcessToJobObject(is_, pi.hp)) { int h = Marshal.GetLastWin32Error(); TerminateProcess(pi.hp, 1); throw new Win32Exception(h); }
        ResumeThread(pi.ht);
        Yaz("PID " + pi.pid);
        var okur = new Thread(() => {
            string s;
            while ((s = Console.In.ReadLine()) != null) {
                if (s == "ALTF4") Gizlide(masa, () => {
                    int n = 0;
                    foreach (var h in Pencereler()) { int p; GetWindowThreadProcessId(h, out p); if (p == pi.pid && GetWindow(h, 4) == IntPtr.Zero && PostMessageW(h, 260, (IntPtr)115, (IntPtr)540934145)) n++; }
                    Yaz("ALTF4 " + n);
                });
                else if (s == "SAY") { int g = 0; Gizlide(masa, () => g = Pencereler().Count); Yaz("SAY " + g + " " + Pencereler().Count); }
            }
            // Testi yürüten betik bitti ya da çöktü: geride süreç bırakma.
            TerminateJobObject(is_, 1); Environment.Exit(0);
        });
        okur.IsBackground = true; okur.Start();
        while (WaitForSingleObject(pi.hp, 250) != 0) {
            if (Pencereler().Count > 0) { TerminateJobObject(is_, 87); Yaz("SIZINTI"); break; }
        }
        WaitForSingleObject(pi.hp, 5000);
        uint kod; GetExitCodeProcess(pi.hp, out kod); Yaz("CIKIS " + unchecked((int)kod));
        // İş, okuyucu bitene kadar açık kalır; "artık süreç" sınamaları gerçeği görür.
        okur.Join(); CloseDesktop(masa); return 0;
    }
}
