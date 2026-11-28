// Node.js 18+. Usage: node examples/client.mjs "logistics"
const URL = 'https://vortexnode.dev/api/mcp';
const query = process.argv[2] ?? 'logistics';

async function rpc(id, method, params) {
  const res = await fetch(URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id, method, params }),
  });
  const msg = await res.json();
  if (msg.error) throw new Error(`${msg.error.code}: ${msg.error.message}`);
  return msg.result;
}

const init = await rpc(1, 'initialize', {});
console.log(`Connected to ${init.serverInfo.name} v${init.serverInfo.version}`);

const result = await rpc(2, 'tools/call', {
  name: 'search_verified_nodes',
  arguments: { query, limit: 3 },
});

const { nodes } = JSON.parse(result.content[0].text);
if (!nodes.length) {
  console.log(`No verified nodes match "${query}".`);
} else {
  for (const node of nodes) {
    console.log(`\n${node.company_name} (${node.domain_url})`);
    console.log(node.structured_summary ?? 'No summary yet.');
  }
}
