# PraxByte

[Türkçe](README.md)

PraxByte is an offline Windows desktop application for learning programming by doing. Lessons, exercises and labs live in one place. No account is needed, and progress and notes stay on your own computer.

> The project is under development. The installer has been tried on a clean Windows 11, but it is unsigned and not released yet.

## Why PraxByte?

Beginners often have to install tools, search through scattered material and guess what their code does internally, all at once. PraxByte puts the explanation, the sample code, step-by-step tracing and practice on one screen. There are no locked lessons, point races or daily streaks.

## Courses and labs

The 0.9.9 candidate includes 508 lessons, 1,510 questions, 207 practical exercises, 21 capstones and 21 additional web projects. English translation and educator review are in progress.

| Course | Lessons | Try it |
|---|---:|---|
| C++ | 87 | Compile learner code in WebAssembly. A separate native package supports bundled examples. |
| HTML and CSS | 73 | Build a multi-page site and inspect the box model in a live preview. |
| Assembly 8086 | 67 | Assemble with NASM and trace registers, flags and the stack with MartyPC. |
| SQL and T-SQL | 65 | Query SQLite in memory and compare dialects. |
| JavaScript | 60 | Run QuickJS with simulated file and network examples. |
| Python | 49 | Trace variables and calls using bundled Pyodide. |
| C | 37 | Compile C17 code. Memory illustrations are available. Follow a line-by-line run record of your own program. C, C++ and Arduino need a separate toolchain package. |
| Git and GitHub | 35 | Resolve a merge conflict inside a simulated repository. |
| Electronics and Arduino | 29 | Explore 32 circuits as schematics or breadboards. Board and servo behavior is simulated. |
| Computer hardware | 6 | Choose compatible parts, work out the power margin and find the cause of four ready-made faults. The products are fictional. |

## Learning map

Pick a station to find lessons and connections across courses. There are no locked lessons. Practice with quizzes, mock exams and job scenarios.

![Sample learning map](docs/images/metro.webp)

| Python trace | Arduino traffic light |
|---|---|
| ![Variables and call stack](docs/images/python.webp) | ![Breadboard and sketch](docs/images/breadboard.webp) |

## Offline use and limits

Lessons and core exercises run offline. Each local profile keeps its own progress, notes and code. Back up or restore a profile from the profile screen. If saving fails repeatedly, keep a separate copy before leaving the editor.

The tutor cites lessons. Its optional local model can make mistakes. Initial downloads need internet access. C, C++ and Arduino code needs an extra package, installed from Settings → Components. MySQL is optional. SQL Server LocalDB has yet to be tested on a real engine.

[Windows setup and rollback](docs/installation/WINDOWS.md) · [Architecture](docs/architecture/ARCHITECTURE.md) · [Security](SECURITY.md)

## Requirements

The application targets Windows 10 and 11 (x64); testing so far has been done on Windows 11. WebView2 Runtime is required.

For development you also need:

- Git
- Node.js 26 or later, and npm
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
npm test
npm run desktop:build
```

Lesson content check, from the repository root:

```powershell
node tools/egitim/kalite.mjs
```

The program is built at `apps\desktop\src-tauri\target\release\praxbyte.exe`, next to its `nasm` folder. Browser tests use the installed Microsoft Edge.

See [test groups](tools/test/README.md) and the [roadmap](docs/architecture/ROADMAP.md). Visible desktop tests require separate permission.

## Contributing

Open an [issue](https://github.com/kilicaslanmustafaberk/PraxByte/issues) for bugs and suggestions. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first.

## Developers

- [kilicaslanmustafaberk](https://github.com/kilicaslanmustafaberk)
- [efebafrali](https://github.com/efebafrali)

## Licence

No licence has been chosen for this project yet. Visible source code does not grant permission to use, modify or distribute it. Third-party components are covered by their own licences; see [UCUNCU-TARAF.md](UCUNCU-TARAF.md).
