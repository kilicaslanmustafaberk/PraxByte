#include <iostream>
#include <thread>
int main() { std::thread t([] { std::cout << "is parcacigi\n"; }); t.join(); }
