// Veri türü boyutları: iki hedefin farkını ölçer.
#include <iostream>
#include <limits>
int main() {
    std::cout << "int " << sizeof(int) << "\nlong " << sizeof(long) << "\nlong long " << sizeof(long long)
              << "\nsize_t " << sizeof(std::size_t) << "\nisaretci " << sizeof(void*) << "\nwchar_t "
              << sizeof(wchar_t) << "\nlong double " << sizeof(long double) << " basamak "
              << std::numeric_limits<long double>::digits << "\nchar isaretli "
              << std::numeric_limits<char>::is_signed << "\n";
    return 0;
}
