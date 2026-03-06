# DaharBrowser Architecture

## Overview

DaharBrowser is a specialized desktop browser shell built for Civil Engineering Software Development workflows. It combines a modern web browser with engineering-specific tools and integrations.

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        DaharBrowser                              │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                    Frontend (React)                      │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐ │   │
│  │  │  TabBar     │  │ AddressBar  │  │  Sidebar        │ │   │
│  │  │  (Tabs)     │  │  (URL)      │  │  (Dahar Tools)  │ │   │
│  │  └─────────────┘  └─────────────┘  └─────────────────┘ │   │
│  │  ┌─────────────────────────────────────────────────────┐ │   │
│  │  │              WebView / Page Content                  │ │   │
│  │  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌──────────┐  │ │   │
│  │  │  │ Welcome │ │TerraSim │ │External │ │ FastAPI  │  │ │   │
│  │  │  │  Page   │ │  Page   │ │   URL   │ │  Page    │  │ │   │
│  │  │  └─────────┘ └─────────┘ └─────────┘ └──────────┘  │ │   │
│  │  └─────────────────────────────────────────────────────┘ │   │
│  └─────────────────────────────────────────────────────────┘   │
│                              │                                   │
│  ┌───────────────────────────┼─────────────────────────────┐   │
│  │       Tauri (Rust)        │                             │   │
│  │  ┌─────────────────────┐  │  ┌───────────────────────┐  │   │
│  │  │   Core Commands     │  │  │   Security Layer      │  │   │
│  │  │  - File I/O         │  │  │  - CSP Headers        │  │   │
│  │  │  - Unit Conversion  │  │  │  - Sandboxing         │  │   │
│  │  │  - Cache Management │  │  │  - Protocol Handling  │  │   │
│  │  │  - System Info      │  │  │  - Permission Scope   │  │   │
│  │  └─────────────────────┘  │  └───────────────────────┘  │   │
│  └───────────────────────────┼─────────────────────────────┘   │
│                              │                                   │
└──────────────────────────────┼───────────────────────────────────┘
                               │
                    ┌──────────┴──────────┐
                    │   FastAPI (Python)   │
                    │  ┌───────────────┐   │
                    │  │  REST API     │   │
                    │  │  - Projects   │   │
                    │  │  - Soil Data  │   │
                    │  │  - Calculate  │   │
                    │  └───────────────┘   │
                    │  ┌───────────────┐   │
                    │  │   SQLite DB   │   │
                    │  └───────────────┘   │
                    └──────────────────────┘
```

## Component Hierarchy

### Frontend Components

```
App.tsx
├── TitleBar (Window controls)
├── TabBar (Tab management)
├── AddressBar (URL input, navigation)
├── Sidebar (Engineering toolbar)
│   ├── TerraIDPanel (Database search)
│   ├── UnitConverterPanel (Unit conversions)
│   ├── FastAPIPanel (Backend dashboard)
│   ├── ProjectsPanel (File manager)
│   └── SettingsPanel (Configuration)
└── WebViewContainer / Page Components
    ├── WelcomePage
    ├── TerraSimPage
    ├── TerraPilePage
    ├── FastAPIPage
    ├── SwaggerPage
    └── SettingsPage
```

### State Management

**Zustand Store Structure:**
```typescript
interface BrowserStore {
  // Tabs
  tabs: Tab[];
  activeTabId: string | null;
  
  // Sidebar
  sidebarOpen: boolean;
  sidebarPanel: SidebarPanel;
  
  // System
  devToolsOpen: boolean;
  fastAPIStatus: FastAPIStatus;
  systemInfo: SystemInfo | null;
}
```

## Data Flow

### Navigation Flow
```
User Input (AddressBar)
    ↓
URL Parsing (url-utils.ts)
    ↓
Protocol Detection
    ├── External URL (https/http)
    │   └── WebViewContainer (iframe)
    │
    └── Internal Protocol (dahar://)
        └── Page Component
```

### Rust-React Bridge
```
React Component
    ↓
tauri-api.ts (wrapper)
    ↓
invoke() (Tauri API)
    ↓
Rust Command Handler
    ↓
System Operation
    ↓
Return Result
    ↓
React Update
```

## Security Architecture

### Sandboxing Strategy

1. **External Content Isolation**
   - External URLs rendered in sandboxed iframes
   - CSP headers restrict script execution
   - No direct file system access

2. **Permission Scope**
   ```json
   {
     "fs": {
       "scope": ["$APPDATA/**", "$HOME/.dahar/**"]
     },
     "http": {
       "scope": ["http://localhost:*", "https://*"]
     }
   }
   ```

3. **Protocol Security**
   - `dahar://` protocols validated before execution
   - Dangerous protocols (javascript:, vbscript:) blocked
   - URL sanitization on all navigation

### File System Security

```rust
// Rust commands validate paths before access
#[tauri::command]
async fn read_project_metadata(file_path: String) -> Result<ProjectMetadata, DaharError> {
    let path = PathBuf::from(&file_path);
    
    // Check if path is in allowed scope
    if !is_path_allowed(&path) {
        return Err(DaharError::PermissionDenied);
    }
    
    // Proceed with file operation
    // ...
}
```

## Module Descriptions

### Frontend Modules

| Module | Purpose |
|--------|---------|
| `browserStore.ts` | Global state management with Zustand |
| `tauri-api.ts` | Rust command wrappers |
| `url-utils.ts` | URL parsing and protocol detection |
| `TitleBar.tsx` | Window controls (minimize, maximize, close) |
| `TabBar.tsx` | Multi-tab management with drag-drop |
| `AddressBar.tsx` | URL input with protocol indicators |
| `Sidebar.tsx` | Collapsible engineering toolbar |
| `WebViewContainer.tsx` | External URL renderer |

### Rust Modules

| Module | Purpose |
|--------|---------|
| `main.rs` | Tauri command handlers |
| `tauri.conf.json` | Security policies and permissions |

### FastAPI Modules

| Module | Purpose |
|--------|---------|
| `main.py` | REST API endpoints |
| `DATABASE_PATH` | SQLite database location |

## Custom Protocols

### dahar:// Protocol Handler

```typescript
// URL: dahar://terrasim?project=123
const handler = parseDaharProtocol(url);
// Result: { protocol: 'dahar', action: 'terrasim', params: { project: '123' } }
```

### Supported Actions

| Action | Component | Description |
|--------|-----------|-------------|
| `welcome` | WelcomePage | Landing page |
| `terrasim` | TerraSimPage | Geotechnical simulation |
| `terrapile` | TerraPilePage | Pile foundation analysis |
| `fastapi` | FastAPIPage | Backend dashboard |
| `swagger` | SwaggerPage | API documentation |
| `projects` | ProjectsPage | File manager |
| `settings` | SettingsPage | Configuration |

## Unit Conversion System

### Conversion Flow
```
Input Value + From Unit + To Unit + Category
    ↓
Convert to Base Unit (e.g., Newton, Pascal)
    ↓
Convert from Base to Target Unit
    ↓
Return Result with Formula
```

### Supported Categories
- Force (N, kN, MN, kgf, tonf, lbf, kip)
- Pressure (Pa, kPa, MPa, bar, psi, kg/cm²)
- Unit Weight (kN/m³, kg/m³, g/cm³, lb/ft³)
- Length, Area, Volume, Density

## Cache System

### Implementation
```rust
// SQLite-based cache with TTL
struct CacheEntry {
    key: String,
    value: String,
    expires_at: Option<String>,
}
```

### Operations
- `set_cache_item(key, value, ttl_seconds)`
- `get_cache_item(key)` - Returns None if expired
- `clear_cache()` - Remove all entries

## Build Process

### Development
```bash
# Terminal 1: Frontend
npm run dev

# Terminal 2: Tauri
npm run tauri-dev

# Terminal 3: FastAPI
cd fastapi-bridge && python main.py
```

### Production
```bash
# Build frontend
npm run build

# Build Tauri app
npm run tauri-build
```

## Extension Points

### Adding New Sidebar Panels

1. Create component in `src/components/sidebar-panels/`
2. Add to `Sidebar.tsx` navigation
3. Update `SidebarPanel` type

### Adding New Tauri Commands

1. Add command handler in `src-tauri/src/main.rs`
2. Register in `invoke_handler`
3. Create wrapper in `src/lib/tauri-api.ts`

### Adding New FastAPI Endpoints

1. Add endpoint in `fastapi-bridge/main.py`
2. Update database schema if needed
3. Add to Swagger documentation

## Performance Considerations

1. **Lazy Loading**: Sidebar panels loaded on demand
2. **Virtual Scrolling**: Large lists use windowing
3. **Debouncing**: Search inputs debounced 300ms
4. **Memoization**: Expensive calculations cached
5. **Iframe Pooling**: WebViews reused where possible

## Error Handling

### Frontend
```typescript
try {
  const result = await readProjectMetadata(path);
} catch (error) {
  // Display user-friendly error
  showErrorToast(error.message);
}
```

### Rust
```rust
#[tauri::command]
async fn command() -> Result<Success, DaharError> {
    // Operations that might fail
    risky_operation().map_err(|e| DaharError::from(e))?;
    Ok(Success)
}
```
