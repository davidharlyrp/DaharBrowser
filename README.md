# DaharBrowser - Specialized Engineering Browser Shell

A desktop browser designed specifically for Civil Engineering Software Development workflows, built with Tauri (Rust) + React + TypeScript + Tailwind CSS.

## Features

### Core Browser Features
- **Multi-tab browsing** with drag-and-drop support
- **Address bar** with protocol detection (https, http, dahar://)
- **Navigation controls** (back, forward, refresh)
- **DevTools** (F12 toggle)
- **Cache & cookies** support
- **Secure sandboxing** via Tauri

### Engineering-Specific Features
- **TerraID Integration** - Indonesian geotechnical database
- **Unit Converter** - Engineering-focused conversions (kN, MPa, kg/cm², etc.)
- **FastAPI Dashboard** - Local backend management
- **Swagger UI** - API documentation
- **Project Manager** - Geotechnical file handling

### Terra Ecosystem Integration
- **TerraSim** - Geotechnical simulation interface
- **TerraPile** - Pile foundation analysis
- **TerraID** - Open-source Indonesian geotechnical database

## Architecture

```
DaharBrowser/
├── src/                          # React Frontend
│   ├── components/               # UI Components
│   │   ├── pages/               # Page components (Welcome, TerraSim, etc.)
│   │   ├── sidebar-panels/      # Sidebar panels (TerraID, Converter, etc.)
│   │   ├── TitleBar.tsx         # Window title bar
│   │   ├── TabBar.tsx           # Tab management
│   │   ├── AddressBar.tsx       # URL input with protocol handling
│   │   ├── Sidebar.tsx          # Engineering toolbar
│   │   └── WebViewContainer.tsx # External URL renderer
│   ├── store/                   # Zustand state management
│   ├── lib/                     # Utilities
│   ├── types/                   # TypeScript definitions
│   └── styles/                  # Global CSS
├── src-tauri/                   # Rust Backend
│   ├── src/main.rs             # Tauri commands
│   └── tauri.conf.json         # Tauri configuration
├── fastapi-bridge/              # Python Backend
│   ├── main.py                 # FastAPI server
│   └── requirements.txt        # Python dependencies
└── package.json
```

## Tech Stack

| Layer | Technology |
|-------|------------|
| Core Engine | Tauri (Rust) |
| UI Layer | React + TypeScript + Tailwind CSS |
| State Management | Zustand |
| Icons | Lucide React |
| Local Backend | FastAPI (Python) |
| Database | SQLite |

## Installation

### Prerequisites
- Node.js 18+
- Rust 1.70+
- Python 3.11+ (for FastAPI backend)

### Setup

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/dahar-browser.git
cd dahar-browser
```

2. **Install frontend dependencies**
```bash
npm install
```

3. **Install Tauri CLI**
```bash
cargo install tauri-cli
```

4. **Setup FastAPI backend**
```bash
cd fastapi-bridge
pip install -r requirements.txt
cd ..
```

## Development

### Run Frontend Only
```bash
npm run dev
```

### Run with Tauri (Full App)
```bash
npm run tauri-dev
```

### Run FastAPI Backend
```bash
cd fastapi-bridge
python main.py
```

The backend will be available at `http://localhost:8000`

### Build for Production
```bash
npm run tauri-build
```

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `F12` | Toggle DevTools |
| `Ctrl/Cmd + T` | New Tab |
| `Ctrl/Cmd + W` | Close Tab |
| `Ctrl/Cmd + L` | Focus Address Bar |
| `Ctrl/Cmd + B` | Toggle Sidebar |
| `Ctrl/Cmd + R` | Refresh Page |
| `Ctrl/Cmd + Shift + ]` | Next Tab |
| `Ctrl/Cmd + Shift + [` | Previous Tab |

## Custom Protocols

DaharBrowser supports custom `dahar://` protocols:

| Protocol | Description |
|----------|-------------|
| `dahar://welcome` | Welcome page |
| `dahar://terrasim` | TerraSim interface |
| `dahar://terrapile` | TerraPile interface |
| `dahar://fastapi` | FastAPI dashboard |
| `dahar://swagger` | Swagger UI |
| `dahar://projects` | Project manager |
| `dahar://settings` | Browser settings |

## Security

DaharBrowser uses Tauri's multi-process architecture with sandboxing:

- **External websites** run in isolated iframes with restricted permissions
- **Local file access** requires explicit user action (file picker)
- **API calls** are validated and scoped
- **CSP headers** prevent XSS attacks

## Unit Converter Categories

- **Force**: N, kN, MN, kgf, tonf, lbf, kip
- **Pressure**: Pa, kPa, MPa, GPa, bar, psi, kg/cm²
- **Unit Weight**: kN/m³, N/m³, kg/m³, g/cm³, t/m³
- **Length**: m, cm, mm, km, ft, in
- **Area**: m², cm², mm², ft², acre, ha
- **Volume**: m³, cm³, L, ft³, gal
- **Density**: kg/m³, g/cm³, t/m³, lb/ft³

## FastAPI Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/health` | GET | Health check |
| `/api/v1/projects` | GET | List projects |
| `/api/v1/projects` | POST | Create project |
| `/api/v1/calculate` | POST | Run calculation |
| `/api/v1/soil-data` | GET | Get soil data |
| `/api/v1/convert` | POST | Unit conversion |
| `/api/v1/terraid/search` | POST | Search TerraID |

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License - see LICENSE file for details

## Acknowledgments

- Built with [Tauri](https://tauri.app/)
- UI powered by [React](https://react.dev/) and [Tailwind CSS](https://tailwindcss.com/)
- Icons by [Lucide](https://lucide.dev/)
- Backend powered by [FastAPI](https://fastapi.tiangolo.com/)

---

**DaharBrowser** - Engineering the future of geotechnical software development.
