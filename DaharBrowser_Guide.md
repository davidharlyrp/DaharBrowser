# DaharBrowser: Testing & Building Guide

DaharBrowser is a specialized desktop browser built with **Tauri (Rust)**, **React**, and **FastAPI (Python)**. This guide will walk you through how to use the project for development, testing, and building it into a `.exe` file.

## 1. Environment Setup

Before you start, ensure you have the following installed:

*   **Node.js (18+)**: To run the React frontend and Tauri CLI.
*   **Rust (1.70+)**: To build the backend engine. Ensure `cargo` is in your PATH.
*   **Python (3.11+)**: To run the FastAPI backend bridge.
*   **WebView2**: (Windows only) Usually comes with Windows 10/11, but required for the browser to render content.

---

## 2. Development Mode

To run DaharBrowser locally for testing and development:

1.  **Install Frontend Dependencies**:
    ```bash
    npm install
    ```
2.  **Start the FastAPI Backend**:
    Open a new terminal, navigate to `fastapi-bridge`, and run:
    ```bash
    cd fastapi-bridge
    pip install -r requirements.txt
    python main.py
    ```
3.  **Start DaharBrowser (Dev Mode)**:
    In your main terminal, run:
    ```bash
    cd src-tauri
    cargo clean
    ```
    *This will clean the previous build and remove any previous errors.*

    ```bash
    npm run tauri-dev
    ```
    *This will compile the Rust code and launch the desktop window.*

---

## 3. Testing Guide

Currently, the project does not have automated unit tests. You can perform **Manual Testing** or add **Automated Tests**:

### Manual Testing
*   **DevTools**: Press `F12` inside the app to open the browser console and inspect the UI.
*   **Network**: Check the "FastAPI Dashboard" (`dahar://fastapi`) to see if the backend is responding correctly.
*   **Protocols**: Test custom URLs like `dahar://terrasim` or `dahar://welcome` in the address bar.

### Adding Automated Tests (Recommendations)
1.  **Frontend (React)**: Install `vitest` or `jest` to test your React components in `src/`.
2.  **Backend (Rust)**: Add tests at the bottom of [src-tauri/src/main.rs](file:///e:/Website/Dahar%20Browser/src-tauri/src/main.rs). Run them with:
    ```bash
    cargo test --manifest-path src-tauri/Cargo.toml
    ```
3.  **API (FastAPI)**: Use `pytest` on [fastapi-bridge/main.py](file:///e:/Website/Dahar%20Browser/fastapi-bridge/main.py).

---

## 4. How to Build the `.exe`

To create a standalone installer or executable for Windows:

1.  **Update Version**: (Optional) In [src-tauri/tauri.conf.json](file:///e:/Website/Dahar%20Browser/src-tauri/tauri.conf.json), update the `"version"` field.
2.  **Run Build Command**:
    ```bash
    npm run tauri-build
    ```
3.  **Find the Output**:
    After the build finishes, your executable will be located here:
    `src-tauri/target/release/bundle/msi/DaharBrowser_1.0.0_x64_en-US.msi`
    *Note: A standalone `.exe` can also be found in `src-tauri/target/release/DaharBrowser.exe`.*

---

## 5. Troubleshooting & Common Issues

### Rust Version Discrepancies
*   **`get_webview_window` vs `get_window`**: Your [main.rs](file:///e:/Website/Dahar%20Browser/src-tauri/src/main.rs) (line 762) uses `get_webview_window`, which is a **Tauri v2** feature. However, your [Cargo.toml](file:///e:/Website/Dahar%20Browser/src-tauri/Cargo.toml) uses **Tauri v1.6**. 
    *   **Fix**: If you get a compilation error, change it to `window.get_window("main")`.

### Environment Pitfalls
*   **Rust Compiler**: If `tauri-dev` fails, ensure you have the "Desktop development with C++" workload installed via the Visual Studio Installer.
*   **FastAPI Bridge**: DaharBrowser relies on the Python backend for many features (TerraID, Unit Converter). Ensure it is running at `http://localhost:8000`.
*   **Icons**: If the build fails during "Bundling", ensure your icons in `src-tauri/icons/` are in the correct format (e.g., `.ico` for Windows).

---

**DaharBrowser Team** - Engineering the future of geotechnical software.
