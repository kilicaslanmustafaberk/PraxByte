// PraxByte 0.7.2C ölçüm programı (büyük): standart kitaplığın geniş bir kısmını içerir.
// Derleme süresini ve iptal gecikmesini ölçmek içindir. Çıktısı sabittir: "toplam 1275".
#include <algorithm>
#include <array>
#include <bitset>
#include <chrono>
#include <complex>
#include <deque>
#include <exception>
#include <filesystem>
#include <format>
#include <fstream>
#include <functional>
#include <iomanip>
#include <iostream>
#include <list>
#include <map>
#include <memory>
#include <numeric>
#include <optional>
#include <queue>
#include <random>
#include <ranges>
#include <regex>
#include <set>
#include <span>
#include <sstream>
#include <stack>
#include <string>
#include <string_view>
#include <thread>
#include <tuple>
#include <unordered_map>
#include <unordered_set>
#include <variant>
#include <vector>

template <typename T>
concept Sayi = std::integral<T> || std::floating_point<T>;

template <Sayi T>
T topla(std::span<const T> v) {
    return std::accumulate(v.begin(), v.end(), T{});
}

struct Sekil {
    virtual ~Sekil() = default;
    virtual double alan() const = 0;
};
struct Kare : Sekil {
    double a;
    explicit Kare(double x) : a(x) {}
    double alan() const override { return a * a; }
};

int main() {
    std::vector<int> v(50);
    std::iota(v.begin(), v.end(), 1);
    std::map<std::string, int> m{{"bir", 1}, {"iki", 2}};
    std::unordered_map<int, std::string> u{{1, "a"}};
    std::variant<int, std::string> var = 3;
    std::optional<int> o = std::get<int>(var);
    std::regex r("[0-9]+");
    std::ostringstream os;
    os << std::format("{}", topla<int>(v));
    auto kareler = v | std::views::filter([](int x) { return x % 2 == 0; }) | std::views::transform([](int x) { return x * x; });
    long long k = 0;
    for (int x : kareler) k += x;
    std::unique_ptr<Sekil> s = std::make_unique<Kare>(2.0);
    std::cout << "toplam " << os.str() << '\n';
    return (k > 0 && s->alan() == 4.0 && o && std::regex_match("12", r) && m.size() == 2 && u.size() == 1) ? 0 : 1;
}
