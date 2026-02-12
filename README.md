# OMDB MCP Server

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://www.typescriptlang.org/)
[![MCP](https://img.shields.io/badge/MCP-2025--11--25-purple.svg)](https://modelcontextprotocol.io/specification/2025-11-25)
[![MCP Apps](https://img.shields.io/badge/MCP%20Apps-SEP--1865%20(2026--01--26)-green.svg)](https://github.com/modelcontextprotocol/ext-apps/blob/main/specification/2026-01-26/apps.mdx)
[![Docker](https://img.shields.io/badge/Docker-Available-blue.svg)](https://github.com/tyrell/omdb-mcp-server/pkgs/container/omdb-mcp-server)

A [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) server that provides access to the [Open Movie Database (OMDB) API](http://www.omdbapi.com/). Built with the official [`@modelcontextprotocol/sdk`](https://www.npmjs.com/package/@modelcontextprotocol/sdk) in TypeScript, this server allows AI assistants and other MCP clients to search for movies and retrieve detailed movie information.

Supports **MCP Apps** ([SEP-1865](https://github.com/modelcontextprotocol/ext-apps/blob/main/specification/2026-01-26/apps.mdx)) for interactive UI rendering in compatible hosts.

## Table of Contents

- [Features](#features)
- [Architecture & Technology Stack](#architecture--technology-stack)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Configuration](#configuration)
- [MCP Tools](#mcp-tools)
- [MCP Apps UI](#mcp-apps-ui)
- [Transports](#transports)
- [Testing](#testing)
- [Docker](#docker)
- [MCP Client Configuration](#mcp-client-configuration)
- [Contributing](#contributing)
- [License](#license)

## Features

### 🎬 Movie Database Access
- **Search movies** by title with optional year and type filters
- **Get movie details** by title with configurable plot length
- **Look up movies by IMDB ID** for precise results

### ⚡ Intelligent Caching
- In-memory caching with configurable TTL and max entries
- Automatic cache bypass for failed API responses
- Separate cache keys per query variation

### 🔌 MCP Protocol Compliance
- **Protocol version:** 2025-11-25 (latest stable, auto-negotiated by SDK)
- **Streamable HTTP** transport for web-based clients
- **stdio** transport for CLI and pipe-based integrations
- Full JSON-RPC 2.0 support

### 🖥️ MCP Apps (SEP-1865)
- Interactive movie search UI via [`@modelcontextprotocol/ext-apps`](https://github.com/modelcontextprotocol/ext-apps)
- `ui://` resource scheme per SEP-1865 (2026-01-26 stable spec)
- Supports full lifecycle: `ui/initialize`, `ui/notifications/tool-input`, `ui/notifications/tool-result`
- Host theming support via CSS custom properties
- Dark/light mode responsive

### 🚀 Production Ready
- Docker support with multi-stage builds
- Health check endpoint
- Environment-based configuration
- TypeScript with strict mode

## Architecture & Technology Stack

| Component | Technology |
|---|---|
| Runtime | Node.js 18+ |
| Language | TypeScript 5.x |
| MCP SDK | `@modelcontextprotocol/sdk` v1.26.0 |
| MCP Apps | `@modelcontextprotocol/ext-apps` v1.0.1 |
| Schema Validation | Zod |
| HTTP Server | Express |
| Caching | node-cache |
| Testing | Vitest |
| Container | Docker (Node 22 Alpine) |

### Key Components

```
src/
├── index.ts          # Entry point — transport selection (stdio / HTTP)
├── config.ts         # Environment-based configuration
├── omdb-service.ts   # OMDB API client with caching
├── tools.ts          # MCP tool definitions (search, details, IMDB lookup)
├── ui.ts             # MCP Apps registration (SEP-1865)
└── ui/
    └── movie-search.html  # Interactive UI resource
```

## Prerequisites

- [Node.js](https://nodejs.org/) 18 or later
- An [OMDB API key](http://www.omdbapi.com/apikey.aspx) (free tier available)

## Quick Start

### 1. Clone and install

```bash
git clone https://github.com/tyrell/omdb-mcp-server.git
cd omdb-mcp-server
npm install
```

### 2. Configure

```bash
cp .env.template .env
# Edit .env and set your OMDB_API_KEY
```

### 3. Build and run

```bash
npm run build

# stdio mode (for MCP clients like Claude Desktop)
OMDB_API_KEY=your-key node dist/src/index.js

# HTTP mode (for web-based clients)
OMDB_API_KEY=your-key node dist/src/index.js --http
```

### 4. Development mode

```bash
OMDB_API_KEY=your-key npm run dev          # stdio
OMDB_API_KEY=your-key npm run dev -- --http # HTTP on port 8081
```

## Configuration

All configuration is via environment variables:

| Variable | Default | Description |
|---|---|---|
| `OMDB_API_KEY` | *(required)* | Your OMDB API key |
| `PORT` | `8081` | HTTP server port (HTTP mode only) |
| `MCP_SERVER_NAME` | `OMDB Movie Database Server` | Server name in MCP handshake |
| `MCP_SERVER_VERSION` | `1.0.0` | Server version in MCP handshake |
| `CACHE_TTL` | `3600` | Cache time-to-live in seconds |
| `CACHE_MAX_KEYS` | `1000` | Maximum number of cached entries |

## MCP Tools

### 1. `search_movies`

Search for movies by title.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `title` | string | Yes | Movie title to search for |
| `year` | string | No | Year of release (YYYY) |
| `type` | enum | No | `movie`, `series`, or `episode` |

**Example request:**
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "search_movies",
    "arguments": { "title": "The Matrix", "year": "1999" }
  }
}
```

### 2. `get_movie_details`

Get detailed information about a movie by title.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `title` | string | Yes | Movie title |
| `year` | string | No | Year of release |
| `plot` | enum | No | `short` or `full` (default: `full`) |

### 3. `get_movie_by_imdb_id`

Get detailed information about a movie by IMDB ID.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `imdbId` | string | Yes | IMDB ID (e.g., `tt0133093`) |
| `plot` | enum | No | `short` or `full` (default: `full`) |

### 4. `search_movies_ui` (MCP Apps)

Search for movies with an interactive UI. Same parameters as `search_movies`, but returns results in a rich HTML interface when the host supports MCP Apps.

## MCP Apps UI

This server implements [SEP-1865: MCP Apps](https://github.com/modelcontextprotocol/ext-apps/blob/main/specification/2026-01-26/apps.mdx) — the standard for interactive user interfaces in MCP.

### How it works

1. The server registers a UI resource at `ui://omdb/movie-search.html` with MIME type `text/html;profile=mcp-app`
2. The `search_movies_ui` tool links to this resource via `_meta.ui.resourceUri`
3. When a compatible host (e.g., ChatGPT, Claude) calls the tool:
   - The host fetches the UI resource and renders it in a sandboxed iframe
   - The UI sends `ui/initialize` to the host and receives `McpUiInitializeResult` with host context
   - Tool arguments arrive via `ui/notifications/tool-input`
   - Results arrive via `ui/notifications/tool-result`
   - The UI renders movie data in styled cards with host theme support
4. Hosts that don't support MCP Apps fall back to plain text output

### Extension Identifier

`io.modelcontextprotocol/ui`

### Lifecycle

```
Host                           UI (iframe)
  |                                |
  |  ←── ui/initialize ───────── |
  |  ──→ McpUiInitializeResult → |
  |  ←── ui/notifications/       |
  |       initialized ─────────  |
  |  ──→ ui/notifications/       |
  |       tool-input ──────────→ |
  |  ──→ ui/notifications/       |
  |       tool-result ─────────→ |
  |           ...                 |
  |  ──→ ui/resource-teardown ─→ |
  |  ←── teardown response ───── |
```

## Transports

### stdio (default)

For direct integration with MCP clients like Claude Desktop:

```bash
node dist/src/index.js
```

### Streamable HTTP

For web-based and remote clients:

```bash
node dist/src/index.js --http
```

Endpoints:
- `POST /mcp` — JSON-RPC requests
- `GET /mcp` — SSE streaming
- `DELETE /mcp` — Session cleanup
- `GET /health` — Health check

## Testing

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch
```

### Test curl commands (HTTP mode)

```bash
# Health check
curl http://localhost:8081/health

# Initialize
curl -X POST http://localhost:8081/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": "1",
    "method": "initialize",
    "params": {
      "protocolVersion": "2025-11-25",
      "capabilities": {},
      "clientInfo": { "name": "test-client", "version": "1.0.0" }
    }
  }'

# List tools
curl -X POST http://localhost:8081/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":"2","method":"tools/list","params":{}}'

# Search movies
curl -X POST http://localhost:8081/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": "3",
    "method": "tools/call",
    "params": {
      "name": "search_movies",
      "arguments": { "title": "Inception" }
    }
  }'
```

## Docker

### Build

```bash
docker build -t omdb-mcp-server .
```

### Run

```bash
docker run -d \
  -p 8081:8081 \
  -e OMDB_API_KEY=your-key \
  --name omdb-mcp \
  omdb-mcp-server
```

### Docker Compose

```yaml
version: "3.8"
services:
  omdb-mcp-server:
    build: .
    ports:
      - "8081:8081"
    environment:
      - OMDB_API_KEY=${OMDB_API_KEY}
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "wget", "--spider", "-q", "http://localhost:8081/health"]
      interval: 30s
      timeout: 3s
      retries: 3
```

## MCP Client Configuration

### Claude Desktop

Add to your Claude Desktop configuration (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "omdb": {
      "command": "node",
      "args": ["/path/to/omdb-mcp-server/dist/src/index.js"],
      "env": {
        "OMDB_API_KEY": "your-api-key"
      }
    }
  }
}
```

### HTTP-based clients

Point your MCP client to `http://localhost:8081/mcp` with Streamable HTTP transport.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests: `npm test`
5. Build: `npm run build`
6. Submit a pull request

## License

[MIT](LICENSE)

## Acknowledgments

- [Model Context Protocol](https://modelcontextprotocol.io/) — The protocol standard
- [OMDB API](http://www.omdbapi.com/) — Movie database API
- [SEP-1865: MCP Apps](https://github.com/modelcontextprotocol/ext-apps) — Interactive UI extension
