#include <iostream>
#include <stack>
#include <string>

int main() {
    std::string satir;
    if (!std::getline(std::cin, satir)) {
        std::cout << "Bir satır gir.\n";
        return 1;
    }
    std::stack<char> acik;
    for (std::size_t i = 0; i < satir.size(); ++i) {
        char c = satir[i];
        if (c == '(') acik.push(')');
        else if (c == '[') acik.push(']');
        else if (c == '{') acik.push('}');
        else if (c == ')' || c == ']' || c == '}') {
            if (acik.empty() || acik.top() != c) {
                std::cout << i + 1 << ". karakterde eşi olmayan " << c << "\n";
                return 1;
            }
            acik.pop();
        }
    }
    if (!acik.empty()) {
        std::cout << "Kapanmamış ayraç var, beklenen: " << acik.top() << "\n";
        return 1;
    }
    std::cout << "Dengeli\n";
    return 0;
}
