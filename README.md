# Pinterest Video Downloader & API

A powerful, high-performance Pinterest media downloader architecture utilizing a Chrome Extension frontend and a dedicated Node.js extraction backend designed for Railway.

## Architecture

This project is separated into two decoupled components:

1. **Chrome Extension (Frontend)**
   - Acts as an intuitive overlay injected natively into Chromium browsers.
   - Provides an instant "Paste Link" Popup UI.
   - Provides a "Download Pinterest Video (API Mode)" context menu.
   - Forwards URLs securely to the backend for API extraction to bypass browser DOM limitations.

2. **Node.js Express API (Backend)**
   - Powered by the robust `@lmna22/aio-downloader` NPM module.
   - Provides a dedicated REST endpoint `GET /api/download?url=xxx`
   - Features a built-in server-side Regex fallback for parsing `v1.pinimg.com` S3 streams natively if the library fails.

## Installation

### 1. Deploying the Backend
This core project is built to deploy instantly on [Railway](https://railway.app). 
1. Push this repository to GitHub.
2. In Railway, click **New Project** -> **Deploy from GitHub repo**.
3. Select this repository. Railway will automatically install constraints via `package.json` and boot the Node server.
4. Go to Railway **Networking Settings** and hit **Generate Domain**. Copy that URL!

### 2. Configuring the Extension
1. Inside the extension folder, open `popup.js` and `background.js`.
2. Find the constant `BACKEND_URL` and replace `http://localhost:3000` with the live URL you received from Railway.
3. Open Google Chrome and navigate to `chrome://extensions/`.
4. Enable **Developer Mode**.
5. Click **Load unpacked** and select the folder containing this extension's code.

## Usage
- **Context Menu:** Right-click anywhere on any Pinterest pin or feed and select **`Download Pinterest Video (API Mode)`**.
- **Popup UI:** Click the Extension Icon in your browser bar, paste any valid Pinterest Link into the text box, and hit Download!
