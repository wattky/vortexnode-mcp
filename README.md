# VortexNode MCP

Connect Claude, Cursor or any [Model Context Protocol](https://modelcontextprotocol.io) client to **verified AI knowledge nodes** hosted on [VortexNode](https://vortexnode.dev).

No API key is required. The server is read-only and returns only nodes that their owners have published.

- Endpoint: `https://vortexnode.dev/api/mcp`
- Transport: JSON-RPC 2.0 over HTTP POST
- Protocol version: `2024-11-05`

## Tool

### `search_verified_nodes`

Search verified knowledge nodes by domain, company name, summary or focus area.

| Argument | Type | Description |
|---|---|---|
| `query` | string | Search terms, e.g. a domain or company name. |
| `limit` | integer | Max nodes to return (default 5, max 20). |

Returns `company_name`, `structured_summary` and `llms_txt_content` for each matching active node.

## Setup

### Cursor

Copy [`configs/cursor.json`](configs/cursor.json) into `~/.cursor/mcp.json` (or your project's `.cursor/mcp.json`).

### Claude Desktop

Copy [`configs/claude-desktop.json`](configs/claude-desktop.json) into your Claude Desktop config file. It uses [`mcp-remote`](https://www.npmjs.com/package/mcp-remote) to bridge the remote endpoint. Requires Node.js 18+.

### Any client

```json
{
  "mcpServers": {
    "vortexnode": { "url": "https://vortexnode.dev/api/mcp" }
  }
}
```

## Test from the terminal

```bash
./examples/test-call.sh "logistics"
node examples/client.mjs "logistics"
```

## License

MIT. See [LICENSE](LICENSE). The VortexNode platform itself is proprietary.
