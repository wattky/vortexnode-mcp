// Node.js 18+. Usage: node examples/client.mjs "logistics"
const URL = process.env.VORTEXNODE_MCP_URL ?? 'https://vortexnode.dev/api/mcp';
const query = process.argv[2] ?? 'logistics';
let protocolVersion = '2024-11-05';
let sessionId;
let nextId = 1;

async function post(message) {
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json, text/event-stream',
  };
  if (sessionId) headers['Mcp-Session-Id'] = sessionId;
  if (message.method !== 'initialize') {
    headers['MCP-Protocol-Version'] = protocolVersion;
  }

  const res = await fetch(URL, {
    method: 'POST',
    headers,
    body: JSON.stringify(message),
  });

  sessionId = res.headers.get('mcp-session-id') ?? sessionId;
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`MCP HTTP ${res.status}: ${body || res.statusText}`);
  }
  if (res.status === 202 || !res.body) return null;

  const contentType = res.headers.get('content-type')?.split(';', 1)[0].trim();
  if (contentType === 'application/json') return JSON.parse(await res.text());
  if (contentType === 'text/event-stream') {
    if (message.id === undefined) {
      await res.body.cancel();
      return null;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    try {
      while (true) {
        const { value, done } = await reader.read();
        buffer += decoder.decode(value, { stream: !done });
        let boundary;
        while ((boundary = /\r?\n\r?\n/.exec(buffer))) {
          const event = buffer.slice(0, boundary.index);
          buffer = buffer.slice(boundary.index + boundary[0].length);
          const data = event
            .split(/\r?\n/)
            .filter((line) => line.startsWith('data:'))
            .map((line) => line.slice(5).trimStart())
            .join('\n');
          if (!data || data === '[DONE]') continue;
          const parsed = JSON.parse(data);
          const messages = Array.isArray(parsed) ? parsed : [parsed];
          const response = messages.find((item) => item.id === message.id);
          if (response) {
            await reader.cancel();
            return response;
          }
        }
        if (done) break;
      }
    } finally {
      reader.releaseLock();
    }
    throw new Error(`MCP event stream ended without a response for request ${message.id}`);
  }

  throw new Error(`Unsupported MCP response content type: ${contentType ?? '(missing)'}`);
}

async function rpc(method, params) {
  const id = nextId++;
  const response = await post({ jsonrpc: '2.0', id, method, params });
  const message = response;
  if (!message || message.id !== id) {
    throw new Error(`MCP server did not return a response for ${method}`);
  }
  if (message.error) {
    throw new Error(`${message.error.code}: ${message.error.message}`);
  }
  return message.result;
}

async function notify(method, params = {}) {
  await post({ jsonrpc: '2.0', method, params });
}

const init = await rpc('initialize', {
  protocolVersion,
  capabilities: {},
  clientInfo: { name: 'vortexnode-mcp-example', version: '1.0.0' },
});
if (!init?.protocolVersion || !init.serverInfo?.name) {
  throw new Error('MCP initialize response is missing protocol or server information');
}
protocolVersion = init.protocolVersion;
console.log(`Connected to ${init.serverInfo.name} v${init.serverInfo.version}`);
await notify('notifications/initialized');

const tools = await rpc('tools/list', {});
console.log(`Available tools: ${tools.tools.map((tool) => tool.name).join(', ')}`);

const result = await rpc('tools/call', {
  name: 'search_verified_nodes',
  arguments: { query, limit: 3 },
});

if (result.isError) {
  throw new Error(result.content?.map((item) => item.text ?? '').join('\n') || 'MCP tool call failed');
}
const text = result.content?.find((item) => item.type === 'text')?.text;
if (!text) throw new Error('search_verified_nodes returned no text result');
const { nodes } = JSON.parse(text);
if (!nodes.length) {
  console.log(`No verified nodes match "${query}".`);
} else {
  for (const node of nodes) {
    console.log(`\n${node.company_name} (${node.domain_url})`);
    console.log(node.structured_summary ?? 'No summary yet.');
  }
}
