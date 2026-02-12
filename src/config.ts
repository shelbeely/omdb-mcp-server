import "dotenv/config";

export const config = {
  omdbApiKey: process.env.OMDB_API_KEY ?? "",
  port: parseInt(process.env.PORT ?? "8081", 10),
  serverName: process.env.MCP_SERVER_NAME ?? "OMDB Movie Database Server",
  serverVersion: process.env.MCP_SERVER_VERSION ?? "1.0.0",
  cacheTtl: parseInt(process.env.CACHE_TTL ?? "3600", 10),
  cacheMaxKeys: parseInt(process.env.CACHE_MAX_KEYS ?? "1000", 10),
} as const;

export function validateConfig(): void {
  if (!config.omdbApiKey) {
    console.error("OMDB_API_KEY environment variable is required");
    process.exit(1);
  }
}
