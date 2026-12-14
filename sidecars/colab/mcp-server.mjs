import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PLUGIN_MANIFEST_PATH = path.resolve(__dirname, '..', '..', 'plugin.json');

function readPluginVersion() {
  try {
    const raw = JSON.parse(fs.readFileSync(PLUGIN_MANIFEST_PATH, 'utf8'));
    if (typeof raw?.version === 'string' && raw.version.trim()) {
      return raw.version.trim();
    }
  } catch {}
  return '1.4.0';
}

const SERVER_VERSION = readPluginVersion();

const BRIDGE_CANDIDATES = [
  process.env.AGY_COLAB_BRIDGE_PATH,
  path.join(os.homedir(), '.gemini', 'antigravity', 'sidecar_data', 'agy-colab-panel', 'colab', 'data', 'bridge.json'),
  path.join(os.homedir(), '.gemini', 'antigravity', 'plugin_data', 'agy-colab-panel', 'bridge.json'),
].filter(Boolean);

function loadBridge() {
  for (const filePath of BRIDGE_CANDIDATES) {
    try {
      if (fs.existsSync(filePath)) {
        const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        if (parsed && parsed.url) {
          return { ...parsed, filePath };
        }
      }
    } catch {}
  }
  return null;
}

async function callSidecar(endpoint, body = {}) {
  const bridge = loadBridge();
  if (!bridge) {
    throw new Error(
      'Colab Compute Panel sidecar has not written bridge.json yet. Ensure agy-colab-panel is enabled and reloaded.'
    );
  }
  const url = `${String(bridge.url).replace(/\/$/, '')}${endpoint}`;
  const headers = { 'Content-Type': 'application/json' };
  if (bridge.token) {
    headers['x-sidecar-token'] = bridge.token;
  }
  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(body || {}),
    signal: AbortSignal.timeout(25_000),
  });
  const text = await res.text();
  let json;
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    json = { raw: text };
  }
  if (!res.ok) {
    throw new Error(json?.error || `Sidecar HTTP ${res.status}`);
  }
  return json;
}

const TOOLS = [
  {
    name: 'colab_panel_overview',
    description:
      'Get the full Colab Compute Panel overview: all connected accounts, subscription tier, CU balance, active runtimes (RAM/GPU/idle time), available specs, background keep-alive status, and GPU queue progress.',
    inputSchema: {
      type: 'object',
      properties: {
        manual: {
          type: 'boolean',
          description: 'Force refresh OAuth token and live status (default true).',
        },
        account: {
          type: 'string',
          description: 'Optional target account email or alias; defaults to the active account.',
        },
      },
    },
  },
  {
    name: 'colab_accounts_switch',
    description: 'List all configured Colab accounts with live CU balances, or switch the active account.',
    inputSchema: {
      type: 'object',
      properties: {
        account: {
          type: 'string',
          description: 'Optional account email or alias to switch to; omit to list all accounts.',
        },
      },
    },
  },
  {
    name: 'colab_panel_specs',
    description: 'List all available GPU / TPU / CPU runtime specs (variant, accelerator, shape) for the active or specified account.',
    inputSchema: {
      type: 'object',
      properties: {
        account: {
          type: 'string',
          description: 'Optional target account email or alias; defaults to the active account.',
        },
      },
    },
  },
  {
    name: 'colab_sniper_start',
    description:
      'Start a background GPU/TPU queue job in Colab Compute Panel (synced live with the Overview panel, stops automatically once allocated). Supports shorthand like A100, L4, T4, V100, H100, TPU, CPU.',
    inputSchema: {
      type: 'object',
      properties: {
        accelerator: {
          type: 'string',
          description: 'Target accelerator, e.g. A100 / L4 / T4 / H100 / G4 / V5E1 / V6E1 / NONE.',
        },
        shape: {
          type: 'string',
          description: 'Memory shape: SHAPE_STANDARD (Standard) or SHAPE_HIGHMEM (High-RAM); also accepts STANDARD / HIGHMEM (default SHAPE_STANDARD).',
          enum: ['SHAPE_STANDARD', 'SHAPE_HIGHMEM', 'STANDARD', 'HIGHMEM'],
        },
        variant: {
          type: 'string',
          description: 'Runtime variant such as VARIANT_GPU / VARIANT_TPU / VARIANT_CPU; inferred from accelerator if omitted.',
        },
        interval: {
          type: 'number',
          description: 'Retry interval in seconds (15-300, default 30).',
        },
        account: {
          type: 'string',
          description: 'Optional account email or alias to queue with; defaults to the active account.',
        },
      },
      required: ['accelerator'],
    },
  },
  {
    name: 'colab_sniper_stop',
    description: 'Immediately stop the currently running background GPU queue job.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'colab_sniper_status',
    description: 'Get live status of the GPU queue job, attempt count, recent errors, allocated runtime, and recent logs.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'colab_runtime_keepalive',
    description: 'Toggle 4-minute background keep-alive or trigger an immediate keep-alive heartbeat (including Kernel WebSocket ping) for all or one account.',
    inputSchema: {
      type: 'object',
      properties: {
        enabled: {
          type: 'boolean',
          description: 'Optional: enable or disable 4-minute background auto keep-alive.',
        },
        trigger: {
          type: 'boolean',
          description: 'Trigger an immediate keep-alive ping (default true).',
        },
        account: {
          type: 'string',
          description: 'Optional account email or alias; omit to ping all signed-in accounts.',
        },
      },
    },
  },
  {
    name: 'colab_runtime_delete',
    description: 'Release/delete a specified Colab runtime instance.',
    inputSchema: {
      type: 'object',
      properties: {
        name: {
          type: 'string',
          description: 'Runtime name, e.g. runtimes/xxx or xxx.',
        },
        account: {
          type: 'string',
          description: 'Optional owning account email or alias; defaults to the active account.',
        },
      },
      required: ['name'],
    },
  },
];

async function handleToolCall(name, args = {}) {
  switch (name) {
    case 'colab_panel_overview':
      return await callSidecar('/api/ai/overview', {
        manual: args.manual !== false,
        ...(args.account ? { account: args.account } : {}),
      });
    case 'colab_accounts_switch':
      if (args.account) {
        return await callSidecar('/api/ai/accounts/switch', { account: args.account, refresh: true });
      }
      return await callSidecar('/api/ai/accounts/list', {});
    case 'colab_panel_specs':
      return await callSidecar('/api/ai/specs', args.account ? { account: args.account } : {});
    case 'colab_sniper_start':
      return await callSidecar('/api/ai/queue/start', {
        accelerator: args.accelerator,
        shape: args.shape || 'STANDARD',
        variant: args.variant || 'DEFAULT',
        interval: args.interval || 30,
        ...(args.account ? { account: args.account } : {}),
      });
    case 'colab_sniper_stop':
      return await callSidecar('/api/ai/queue/stop', {});
    case 'colab_sniper_status':
      return await callSidecar('/api/ai/queue/status', {});
    case 'colab_runtime_keepalive':
      return await callSidecar('/api/ai/runtime/keepalive', {
        ...(typeof args.enabled === 'boolean' ? { enabled: args.enabled } : {}),
        trigger: args.trigger !== false,
        ...(args.account ? { account: args.account } : {}),
      });
    case 'colab_runtime_delete':
      return await callSidecar('/api/ai/runtime/delete', {
        name: args.name,
        ...(args.account ? { account: args.account } : {}),
      });
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

function sendJson(obj) {
  process.stdout.write(`${JSON.stringify(obj)}\n`);
}

function sendResult(id, result) {
  sendJson({ jsonrpc: '2.0', id, result });
}

function sendError(id, code, message) {
  sendJson({ jsonrpc: '2.0', id, error: { code, message } });
}

const rl = readline.createInterface({
  input: process.stdin,
  crlfDelay: Infinity,
});

rl.on('line', async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;

  let req;
  try {
    req = JSON.parse(trimmed);
  } catch {
    return;
  }

  const { id, method, params } = req;
  if (method === 'notifications/initialized' || method === 'notifications/cancelled') {
    return;
  }

  try {
    if (method === 'initialize') {
      sendResult(id, {
        protocolVersion: params?.protocolVersion || '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: {
          name: 'agy-colab-panel-sniper',
          version: SERVER_VERSION,
        },
      });
      return;
    }

    if (method === 'ping') {
      sendResult(id, {});
      return;
    }

    if (method === 'tools/list') {
      sendResult(id, { tools: TOOLS });
      return;
    }

    if (method === 'tools/call') {
      const toolName = params?.name;
      const toolArgs = params?.arguments || {};
      try {
        const result = await handleToolCall(toolName, toolArgs);
        sendResult(id, {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
          isError: result?.ok === false,
        });
      } catch (err) {
        sendResult(id, {
          content: [{ type: 'text', text: JSON.stringify({ ok: false, error: err?.message || String(err) }, null, 2) }],
          isError: true,
        });
      }
      return;
    }

    if (id !== undefined && id !== null) {
      sendError(id, -32601, `Method not found: ${method}`);
    }
  } catch (err) {
    if (id !== undefined && id !== null) {
      sendError(id, -32603, err?.message || String(err));
    }
  }
});
