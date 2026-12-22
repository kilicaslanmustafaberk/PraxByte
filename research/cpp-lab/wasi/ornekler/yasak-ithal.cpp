#include <cstdio>
extern "C" __attribute__((import_module("env"), import_name("CreateMutexW"))) int dis(int);
extern "C" __attribute__((import_module("wasi_snapshot_preview1"), import_name("path_open")))
int yol_ac(int, int, const char*, int, int, long long, long long, int, int*);
int main() {
    int fd = -1;
    std::printf("path_open %d\n", yol_ac(3, 0, "C:\\", 3, 0, 1, 1, 0, &fd));
    std::fflush(stdout);
    return dis(1);
}
