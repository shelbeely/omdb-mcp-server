import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import express from "express";
import cors from "cors";
import crypto from "node:crypto";
import { config, validateConfig } from "./config.js";
import { OmdbService } from "./omdb-service.js";
import { registerTools } from "./tools.js";
import { registerUi } from "./ui.js";

validateConfig();

const omdbService = new OmdbService();

const server = new McpServer({
  name: config.serverName,
  version: config.serverVersion,
});

registerTools(server, omdbService);
registerUi(server, omdbService);

const isHttpMode = process.argv.includes("--http");

if (isHttpMode) {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: () => crypto.randomUUID(),
  });

  app.post("/mcp", async (req, res) => {
    await transport.handleRequest(req, res, req.body);
  });

  app.get("/mcp", async (req, res) => {
    await transport.handleRequest(req, res);
  });

  app.delete("/mcp", async (req, res) => {
    await transport.handleRequest(req, res);
  });

  await server.connect(transport);

  app.listen(config.port, () => {
    console.log(`OMDB MCP Server (HTTP) listening on port ${config.port}`);
  });
} else {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("OMDB MCP Server running on stdio");
}
