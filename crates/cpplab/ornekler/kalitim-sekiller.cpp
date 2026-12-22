#include <iomanip>
#include <iostream>
#include <memory>
#include <string>
#include <vector>

class Sekil {
public:
    virtual ~Sekil() = default;
    virtual std::string ad() const = 0;
    virtual double alan() const = 0;
};

class Dikdortgen : public Sekil {
public:
    Dikdortgen(double en, double boy) : en_(en), boy_(boy) {}
    std::string ad() const override { return "Dikdörtgen"; }
    double alan() const override { return en_ * boy_; }

private:
    double en_;
    double boy_;
};

class Daire : public Sekil {
public:
    explicit Daire(double r) : r_(r) {}
    std::string ad() const override { return "Daire"; }
    double alan() const override { return 3.14159265358979 * r_ * r_; }

private:
    double r_;
};

int main() {
    std::vector<std::unique_ptr<Sekil>> sekiller;
    sekiller.push_back(std::make_unique<Dikdortgen>(4, 2.5));
    sekiller.push_back(std::make_unique<Daire>(2));

    double toplam = 0;
    std::cout << std::fixed << std::setprecision(2);
    for (const auto& s : sekiller) {
        // Hangi alan() çalışacağına nesnenin gerçek türü karar verir.
        std::cout << s->ad() << ": " << s->alan() << "\n";
        toplam += s->alan();
    }
    std::cout << "Toplam: " << toplam << "\n";
    return 0;
}
