#include <windows.h>
int main() { return CreateMutexW(nullptr, 0, L"Global\\PraxByteDeneme") != nullptr; }
