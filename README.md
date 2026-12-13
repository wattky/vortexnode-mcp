# VortexNode MCP

Connect AI clients like Claude or Cursor to verified business knowledge nodes on VortexNode.

No API key is needed to query public company nodes.

- **Endpoint:** https://vortexnode.dev/api/mcp
- **Transport:** JSON-RPC 2.0 over HTTP POST
- **Protocol:** 2024-11-05

## Available Tools

### 1. `search_verified_nodes`
Find active company nodes by name, domain, summary, or industry focus.
- `query` (string): Search phrase such as a brand or domain.
- `limit` (integer, optional): Number of results to return (default 5, max 20).

### 2. `get_company_profile`
Fetch owner-verified details and structured profile data for a specific node.
- `domain` or `node_id` (string): Target company identifier.

### 3. `verify_company_domain`
Confirm whether a web domain belongs to an authenticated business entity.
- `domain` (string): Domain name to validate.

### 4. `submit_request`
Send a direct quote, inquiry, or booking request to a listed business.
- `domain` (string): Recipient company domain.
- `details` (object): Contact details and message payload.

### 5. `get_request_status`
Track the current processing state of an earlier inquiry.
- `request_id` (string): Reference ID returned upon submission.

## Quick Configuration

Add this server block to your MCP client settings:

```json
{
  "mcpServers": {
    "vortexnode": {
      "url": "https://vortexnode.dev/api/mcp"
    }
  }
}
```

For local Cursor or Claude Desktop configuration, check the `configs/` directory. Run the example client with Node.js 18 or later:

```sh
node examples/client.mjs "logistics"
```

The client performs the MCP initialization handshake, lists available tools, and searches for matching nodes. `examples/test-call.sh` runs the same check from a terminal.

## License

MIT License. The underlying VortexNode web platform remains proprietary.
