---
name: colab-sniper
description: Control the Colab Compute Panel (agy-colab-panel) GPU queue, background keep-alive, CU balance overview, and runtime lifecycle directly from the AI via the agy-colab-panel-sniper MCP server. Use when the user asks to queue/snipe a Colab GPU (e.g. A100, L4, T4, TPU), check queueing progress, check CU balance/subscription, toggle or trigger runtime keep-alive, or release a Colab runtime.
---

# Colab Compute Panel AI Guide

`agy-colab-panel` exposes the panel's core controls to the AI via the built-in `agy-colab-panel-sniper` MCP server, sharing the same live queue, keep-alive scheduler, and OAuth sessions with the side panel and Overview widget.

## Available Tools (MCP Server: `agy-colab-panel-sniper`)

- **`colab_panel_overview`**: Inspect all connected accounts, subscription tier, remaining CU balance, active runtimes (GPU/RAM/idle duration), available specs, keep-alive stats, and live GPU queue progress (optional `account` parameter).
- **`colab_accounts_switch`**: List all configured Colab accounts with live CU balances, or switch the active account by email or alias (`account`).
- **`colab_panel_specs`**: List all allocatable GPU / TPU / CPU runtime specs for the active or specified account.
- **`colab_sniper_start`**: Start a background GPU/TPU queue job (e.g., `accelerator: "A100"`, `shape: "HIGHMEM"`, `interval: 30`, optional `account`). Syncs live with the panel and stops automatically once allocated.
- **`colab_sniper_status`**: Check attempt count, recent errors, allocated runtime details, and recent queue logs.
- **`colab_sniper_stop`**: Immediately stop the active background queue job.
- **`colab_runtime_keepalive`**: Enable/disable the 4-minute background keep-alive scheduler, or trigger an immediate heartbeat (including Kernel WebSocket ping) for all or one account.
- **`colab_runtime_delete`**: Release/delete a specified Colab runtime instance (optional `account`).

## Recommended Workflow

1. Call `colab_panel_overview` or `colab_panel_specs` first to verify CU balance, running instances, and eligible specs.
2. Once a runtime is allocated, pair with Google's official `colab` MCP (`list_runtimes` / `create_session` / `execute_code`) to run workloads directly on the GPU.
3. All keep-alive and queue logs are written to `~/.gemini/antigravity/sidecar_data/agy-colab-panel/colab/logs/sidecar.log`.
