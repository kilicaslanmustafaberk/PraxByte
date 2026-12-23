# PraxByte

[Türkçe](README.md)

PraxByte is an offline Windows desktop application for learning programming by doing. Lessons, exercises and labs live in one place. No account is needed, and progress and notes stay on your own computer.

> The project is under development. No installer has been released yet.

## Why PraxByte?

Beginners often have to install tools, search through scattered material and guess what their code does internally, all at once. PraxByte puts the explanation, the sample code, step-by-step tracing and practice on one screen. There are no locked lessons, point races or daily streaks.

## Courses

| Course | Lessons | Modules | Final projects |
|---|---|---|---|
| Assembly 8086 | 67 | 26 | 3 |
| C++ | 87 | 24 | 3 |
| SQL and T-SQL | 65 | 15 | 3 |

The lessons and the interface are in Turkish. Content passes automated quality checks, but human review of the topics is not finished.

## What you can do

- Each course has its own hub with a lesson plan, a learning map, projects and your notes.
- Return to your current lesson from the home page and answer a short question on topics you have studied.
- In 64 lessons you learn by changing values: predict the result first, then follow the memory, flow or table step by step. This covers 20 C++, 21 Assembly and 23 SQL lessons.
- Read lessons in any order and trace the same sample's code, variables and output step by step on one screen.
- Use focus mode to keep only the lesson text, and return to your panels with one key.
- Solve questions that are regenerated with new values, and revisit your mistakes later.
- Practise with mixed exercises and resume an unfinished session.
- Keep lesson notes, bookmark lessons, and search the glossary and lessons.
- Compare the same concept across Assembly, C++ and SQL.
- Use several local profiles, and back up and restore them.
- Write an answer in a different but equivalent way (for example `i += 1` instead of `i++`) and it is still accepted.
- Change the interface text size and colour contrast, and reduce motion.

## Labs

All three labs are listed on one page. Open one empty, or start with a ready-made sample.

| Lab | What really runs? |
|---|---|
| Assembly 8086 | Code is assembled with NASM and runs on an 8086 CPU core based on MartyPC. You can watch registers, flags, memory and the stack, and step forwards and backwards. |
| C++ | The bundled samples are compiled with a real compiler (LLVM-MinGW) and run in an interactive console. A separate language pack is required. |
| Visual SQL | Shows the table, row and join steps of prepared queries. It is not a SQL Server connection. |

## Current limitations

- C++ code written by the learner is not executed yet. It is deliberately disabled until the security work is complete.
- The C++ language pack is not in this repository. Without it, C++ lessons can be read but compiling is disabled in the lab.
- SQL sample results were checked with SQLite, not on a real SQL Server.
- The Assembly lab has no BIOS or DOS services.
- The application has only been tried on Windows. It has not been tested with a screen reader yet.

## Offline use

Lessons, exercises and labs do not need an internet connection. A connection is only used when preparing the development environment for the first time.

## Requirements

The application targets Windows 10 and 11 (x64); testing so far has been done on Windows 11. WebView2 Runtime is required.

For development you also need:

- Git
- Node.js 22.12 or later, and npm
- Stable Rust (MSVC), 1.92 or later
- Visual Studio 2022 C++ Build Tools and the Windows SDK

Tested versions are listed in [BAGIMLILIKLAR.md](docs/architecture/BAGIMLILIKLAR.md) (Turkish).

## Development setup

Run these commands in PowerShell.

```powershell
git clone https://github.com/kilicaslanmustafaberk/PraxByte.git
cd PraxByte\crates\lab8086
powershell -NoProfile -ExecutionPolicy Bypass -File yama\hazirla.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File nasm\hazirla-nasm.ps1
cd ..\..\apps\desktop
npm ci --ignore-scripts
npm run desktop:dev
```

The first two scripts download a pinned version of MartyPC and NASM 3.02 from their official sources and verify the NASM checksum. See [BASLA.md](docs/development/BASLA.md) (Turkish) for details.

## Build and test

In `apps\desktop`:

```powershell
npm run typecheck
npm run check
npm run test:unit
npm run test:browser
cargo test --manifest-path src-tauri/Cargo.toml --locked
npm run desktop:build
```

Lesson content check, from the repository root:

```powershell
node tools/egitim/kalite.mjs
```

The program is built at `apps\desktop\src-tauri\target\release\praxbyte.exe`, next to its `nasm` folder. Browser tests use the installed Microsoft Edge.

## Roadmap

- Human review of the lesson content
- Running learner-written C++ code safely
- Python, JavaScript and Rust courses

No dates are promised. See [ROADMAP.md](docs/architecture/ROADMAP.md) (Turkish).

## Contributing

Open an [issue](https://github.com/kilicaslanmustafaberk/PraxByte/issues) for bugs and suggestions. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first.

## Developers

- [kilicaslanmustafaberk](https://github.com/kilicaslanmustafaberk)
- [efebafrali](https://github.com/efebafrali)

## Licence

No licence has been chosen for this project yet. Visible source code does not grant permission to use, modify or distribute it. Third-party components are covered by their own licences; see [UCUNCU-TARAF.md](UCUNCU-TARAF.md).
