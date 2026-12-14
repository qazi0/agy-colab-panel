# Colab Compute Panel (English Edition)

English fork of [cyscjl/agy-colab-panel](https://github.com/cyscjl/agy-colab-panel): a native Antigravity 2.0 UI Extension (Sidecar) and MCP server for monitoring Google Colab compute units (CU), managing multiple accounts, running 4-minute background keep-alive heartbeats, and auto-queueing GPUs/TPUs.

Zero Python dependencies and no `npm install` required. Reuses Antigravity's built-in Node.js and `sidecar_sdk`, does not patch `app.asar`, and stores OAuth tokens locally only.

## Features

- **OAuth 2.0 (PKCE) & Multi-Account Support:** Connect one or more Google accounts using your own Desktop `client_secret.json` (shared default or per-account GCP project). Automatic 60-minute access and proxy token refresh without interrupting running VMs.
- **Native Side Panel & Overview Embed:** Open standalone from Antigravity's right sidebar (**+ / ⋮ -> Extensions -> Colab Compute Panel**), or mount directly inside the Overview pane when launched with `--remote-debugging-port=0`.
- **4-Minute Background Keep-Alive:** Independent sidecar scheduler sends silent WebSocket heartbeats to idle Jupyter kernels (resetting the ~90-minute idle timeout) and lightweight status probes to busy kernels without interrupting training jobs.
- **GPU / TPU Auto-Queue:** Poll for scarce accelerators (`G4`, `H100`, `A100`, `L4`, `T4`, `V5E1`, `V6E1`, `CPU`, Standard or High-RAM) on a configurable 15 to 300 second interval with automatic 429 backoff.
- **Built-In MCP Server (`agy-colab-panel-sniper`):** Registers 8 MCP tools (`colab_panel_overview`, `colab_accounts_switch`, `colab_panel_specs`, `colab_sniper_start`, `colab_sniper_status`, `colab_sniper_stop`, `colab_runtime_keepalive`, `colab_runtime_delete`) and the `colab-sniper` skill.
- **No-TUN Proxy & Smart Deferral:** Built-in HTTP/HTTPS/SOCKS5 and WebSocket proxy tunneling that automatically defers to Agy Powertools or process proxy env vars when active.

## Installation

### Option 1: Release ZIP

Download `agy-colab-panel.zip` from [Releases](https://github.com/qazi0/agy-colab-panel/releases/latest) and extract it to:

- **macOS / Linux:** `~/.gemini/config/plugins/agy-colab-panel`
- **Windows:** `%USERPROFILE%\.gemini\config\plugins\agy-colab-panel`

### Option 2: Git Clone

```bash
# macOS / Linux
git clone https://github.com/qazi0/agy-colab-panel.git ~/.gemini/config/plugins/agy-colab-panel
```

```powershell
# Windows (PowerShell)
git clone https://github.com/qazi0/agy-colab-panel.git "$env:USERPROFILE\.gemini\config\plugins\agy-colab-panel"
```

Restart Antigravity after installing so it registers the sidecar UI and `agy-colab-panel-sniper` MCP server.

## First-Time OAuth Setup

This plugin does not bundle a Google OAuth client secret. Create a free Desktop OAuth credential in your own Google Cloud project:

1. **Enable Colab API:** Enable `colaboratory.googleapis.com` in [Google Cloud Console](https://console.cloud.google.com/apis/library/colaboratory.googleapis.com).
2. **Configure Audience & Test Users:** Under [Google Auth Platform -> Audience](https://console.cloud.google.com/auth/audience), select **External** and add your Google account email(s) under **Test users**.
3. **Add Scopes:** Under [Data Access -> Scopes](https://console.cloud.google.com/auth/scopes), add:
   ```text
   openid
   https://www.googleapis.com/auth/userinfo.email
   https://www.googleapis.com/auth/colaboratory
   ```
4. **Create Desktop Credential:** Under [Create OAuth Client](https://console.cloud.google.com/apis/credentials/oauthclient), choose **Desktop app**, download `client_secret_*.json`, and paste or import it in **Colab Compute Panel -> Settings -> Default Global OAuth** (or directly in **+ Add Account**).
5. **Authorize:** Click sign in and make sure the **Colaboratory** permission checkbox is checked on Google's consent screen.

## Upstream & License

- Upstream project: [cyscjl/agy-colab-panel](https://github.com/cyscjl/agy-colab-panel)
- License: [MIT](LICENSE)
