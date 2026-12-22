// C++20 kapsamı: kavram (concept), aralık (range), şablon, akıllı işaretçi, STL ve Türkçe metin.
#include <algorithm>
#include <array>
#include <cmath>
#include <compare>
#include <concepts>
#include <cstdint>
#include <iomanip>
#include <iostream>
#include <map>
#include <memory>
#include <numeric>
#include <optional>
#include <ranges>
#include <set>
#include <span>
#include <sstream>
#include <string>
#include <string_view>
#include <unordered_map>
#include <variant>
#include <vector>

template <typename T>
concept Sayi = std::integral<T> || std::floating_point<T>;

template <Sayi T>
T topla(std::span<const T> v) { return std::accumulate(v.begin(), v.end(), T{}); }

struct Nokta {
    int x{}, y{};
    auto operator<=>(const Nokta&) const = default;
};

struct Sekil {
    virtual ~Sekil() = default;
    virtual double alan() const = 0;
};
struct Daire : Sekil {
    double r;
    explicit Daire(double yaricap) : r(yaricap) {}
    double alan() const override { return 3.14159265358979 * r * r; }
};
struct Kare : Sekil {
    double k;
    explicit Kare(double kenar) : k(kenar) {}
    double alan() const override { return k * k; }
};

struct Iz {
    std::string ad;
    explicit Iz(std::string a) : ad(std::move(a)) { std::cout << "+" << ad << " "; }
    ~Iz() { std::cout << "-" << ad << " "; }
    Iz(const Iz&) = delete;
    Iz& operator=(const Iz&) = delete;
};

std::optional<int> bol(int a, int b) {
    if (b == 0) return std::nullopt;
    return a / b;
}

int main() {
    const std::array<int, 4> a{1, 2, 3, 4};
    std::cout << "toplam " << topla<int>(a) << "\n";
    auto cift = std::views::iota(1, 11) | std::views::filter([](int n) { return n % 2 == 0; });
    for (int n : cift) std::cout << n << ' ';
    std::cout << "\n" << (Nokta{1, 2} < Nokta{1, 3}) << "\n";
    std::vector<std::unique_ptr<Sekil>> s;
    s.push_back(std::make_unique<Daire>(1.0));
    s.push_back(std::make_unique<Kare>(2.0));
    for (const auto& p : s) std::cout << std::fixed << std::setprecision(3) << p->alan() << ' ';
    std::cout << "\n";
    {
        auto p = std::make_shared<Iz>("ortak");
        auto q = p;
        Iz yerel("yerel");
        std::cout << p.use_count() << ' ';
    }
    std::cout << "\n" << bol(7, 2).value_or(-1) << ' ' << bol(7, 0).value_or(-1) << "\n";
    std::map<std::string, int> m{{"çilek", 3}, {"elma", 1}, {"ığdır", 2}};
    for (const auto& [ad, n] : m) std::cout << ad << '=' << n << ' ';
    std::variant<int, std::string> v = std::string("ğüşöçİı");
    std::cout << std::get<std::string>(v) << ' ' << std::get<std::string>(v).size() << "\n";
    std::istringstream g("3.5 kalem 7");
    double d{}; std::string k; int n{};
    g >> d >> k >> n;
    std::cout << d << ' ' << k << ' ' << n << ' ' << std::sqrt(2.0) << "\n";
    std::vector<int> w{5, 3, 9, 1};
    std::ranges::sort(w, std::greater{});
    for (int i : w) std::cout << i << ' ';
    std::cout << std::hex << std::showbase << 255 << "\n";
    return 0;
}
