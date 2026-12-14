# Colab Compute Panel (English Edition)

English fork of [cyscjl/agy-colab-panel](https://github.com/cyscjl/agy-colab-panel): a native Antigravity 2.0 plugin for monitoring Google Colab compute units (CU), keeping runtimes alive, and auto-queueing GPUs/TPUs.

## Installation

### Give This Prompt To Your Agent (Recommended)

Copy and paste this into Antigravity (or another local coding agent):

```markdown
Please install the English edition of the Antigravity companion plugin `agy-colab-panel` from https://github.com/qazi0/agy-colab-panel. Read README.md first, download the latest release ZIP (`agy-colab-panel.zip`) and `SHA256SUMS.txt` from GitHub Releases, verify the SHA-256 checksum, and install it side-by-side into `~/.gemini/config/plugins/agy-colab-panel` (or `%USERPROFILE%\.gemini\config\plugins\agy-colab-panel` on Windows). Do not patch `app.asar`, do not import raw refresh tokens, keep all other plugins, account settings, and chat history intact, and do not force-close the running Antigravity client. Verify `plugin.json` afterward and remind me to restart Antigravity.
```

### Manual Install (Release ZIP)

Download `agy-colab-panel.zip` from [Releases](https://github.com/qazi0/agy-colab-panel/releases/latest) and extract its contents into:

- **macOS / Linux:** `~/.gemini/config/plugins/agy-colab-panel`
- **Windows:** `%USERPROFILE%\.gemini\config\plugins\agy-colab-panel`

Restart Antigravity afterward to load the side panel and MCP tools.

## Features

- **Balance & Runtime Monitor:** View Google Colab subscription tier, remaining CU balance, RAM/VRAM usage, region, and idle countdown across one or more Google accounts.
- **Native Side Panel & Overview Embed:** Open from **+ / ⋮ -> Extensions -> Colab Compute Panel**, or embed directly in the Overview pane.
- **4-Minute Background Keep-Alive:** Keeps idle Colab runtimes from timing out after 90 minutes without interrupting running jobs, even with the panel closed.
- **GPU / TPU Auto-Queue:** Automatically polls for `G4`, `H100`, `A100`, `L4`, `T4`, or TPU instances until allocated.
- **Built-In MCP Tools:** Exposes `agy-colab-panel-sniper` so agents can check balances, switch accounts, queue GPUs, toggle keep-alive, and release runtimes.
- **Zero External Dependencies:** Uses Antigravity's built-in Node.js runtime, never patches `app.asar`, and keeps all tokens local.

## First-Time Google Login Setup

Because this is a third-party plugin, it does not bundle a Google OAuth client secret. Create a free Desktop credential once in your own Google Cloud project:

1. Enable `colaboratory.googleapis.com` in [Google Cloud Console](https://console.cloud.google.com/apis/library/colaboratory.googleapis.com).
2. In [Google Auth Platform -> Audience](https://console.cloud.google.com/auth/audience), select **External** and add your Google email(s) under **Test users**.
3. In [Data Access -> Scopes](https://console.cloud.google.com/auth/scopes), add:
   ```text
   openid
   https://www.googleapis.com/auth/userinfo.email
   https://www.googleapis.com/auth/colaboratory
   ```
4. In [Create OAuth Client](https://console.cloud.google.com/apis/credentials/oauthclient), select **Desktop app**, download the JSON file, and paste or import it in **Colab Compute Panel -> Settings -> Default Global OAuth** (or **+ Add Account**).
5. Sign in and make sure the **Colaboratory** permission box is checked on Google's consent screen.

## Upstream & License

- Upstream project: [cyscjl/agy-colab-panel](https://github.com/cyscjl/agy-colab-panel)
- License: [MIT](LICENSE)
