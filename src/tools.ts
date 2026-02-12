import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { OmdbMovie, OmdbSearchResponse } from "./omdb-service.js";
import { OmdbService } from "./omdb-service.js";

export function formatSearchResults(data: OmdbSearchResponse): string {
  if (data.Response !== "True" || !data.Search) {
    return `No results found. ${data.Error ?? ""}`.trim();
  }
  const lines = [`Search Results (${data.totalResults} total):\n`];
  data.Search.forEach((item, i) => {
    lines.push(`${i + 1}. ${item.Title} (${item.Year})`);
    lines.push(`   Type: ${item.Type}`);
    lines.push(`   IMDB ID: ${item.imdbID}`);
    lines.push("");
  });
  return lines.join("\n");
}

export function formatMovieDetails(movie: OmdbMovie): string {
  if (movie.Response !== "True") {
    return `Movie not found. ${movie.Error ?? ""}`.trim();
  }
  const lines = [
    `🎬 ${movie.Title} (${movie.Year})`,
    "",
    `IMDB ID: ${movie.imdbID}`,
    `Rating: ${movie.Rated}`,
    `Runtime: ${movie.Runtime}`,
    `Genre: ${movie.Genre}`,
    `Director: ${movie.Director}`,
    `Cast: ${movie.Actors}`,
    `IMDB Rating: ${movie.imdbRating}/10`,
    `Metacritic Score: ${movie.Metascore}/100`,
    "",
    "Plot:",
    movie.Plot,
    "",
    `Awards: ${movie.Awards}`,
  ];
  return lines.join("\n");
}

export function registerTools(server: McpServer, omdbService: OmdbService): void {
  server.tool(
    "search_movies",
    "Search for movies by title",
    {
      title: z.string().describe("Movie title to search for"),
      year: z.string().optional().describe("Year of release"),
      type: z.enum(["movie", "series", "episode"]).optional().describe("Type of content"),
    },
    async ({ title, year, type }) => {
      const result = await omdbService.searchMovies(title, year, type);
      return {
        content: [{ type: "text" as const, text: formatSearchResults(result) }],
      };
    },
  );

  server.tool(
    "get_movie_details",
    "Get detailed information about a movie by title",
    {
      title: z.string().describe("Movie title"),
      year: z.string().optional().describe("Year of release"),
      plot: z.enum(["short", "full"]).optional().default("full").describe("Plot length"),
    },
    async ({ title, year, plot }) => {
      const result = await omdbService.getMovieByTitle(title, year, plot);
      return {
        content: [{ type: "text" as const, text: formatMovieDetails(result) }],
      };
    },
  );

  server.tool(
    "get_movie_by_imdb_id",
    "Get detailed information about a movie by IMDB ID",
    {
      imdbId: z.string().regex(/^tt\d+$/, "Must be a valid IMDB ID (tt followed by digits)").describe("IMDB ID"),
      plot: z.enum(["short", "full"]).optional().default("full").describe("Plot length"),
    },
    async ({ imdbId, plot }) => {
      const result = await omdbService.getMovieByImdbId(imdbId, plot);
      return {
        content: [{ type: "text" as const, text: formatMovieDetails(result) }],
      };
    },
  );
}


