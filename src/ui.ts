import { z } from "zod";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import {
  registerAppTool,
  registerAppResource,
  RESOURCE_MIME_TYPE,
} from "@modelcontextprotocol/ext-apps/server";
import type { OmdbService } from "./omdb-service.js";
import { formatSearchResults } from "./tools.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const RESOURCE_URI = "ui://omdb/movie-search.html";

function loadHtml(): string {
  // Resolve from compiled dist/src/ up to project root, then into src/ui/
  const projectRoot = resolve(__dirname, "..", "..");
  return readFileSync(resolve(projectRoot, "src", "ui", "movie-search.html"), "utf-8");
}

export function registerUi(server: McpServer, omdbService: OmdbService): void {
  registerAppResource(
    server,
    "OMDB Movie Search",
    RESOURCE_URI,
    { description: "Interactive movie search UI" },
    async () => ({
      contents: [
        {
          uri: RESOURCE_URI,
          mimeType: RESOURCE_MIME_TYPE,
          text: loadHtml(),
        },
      ],
    }),
  );

  registerAppTool(
    server,
    "search_movies_ui",
    {
      description: "Search for movies with interactive UI results",
      inputSchema: {
        title: z.string().describe("Movie title to search for"),
        year: z.string().optional().describe("Year of release"),
        type: z
          .enum(["movie", "series", "episode"])
          .optional()
          .describe("Type of content"),
      },
      _meta: { ui: { resourceUri: RESOURCE_URI } },
    },
    async ({ title, year, type }) => {
      const result = await omdbService.searchMovies(title, year, type);
      return {
        content: [
          { type: "text" as const, text: formatSearchResults(result) },
        ],
      };
    },
  );
}
