import { describe, it, expect, vi, beforeEach } from "vitest";
import { OmdbService } from "../src/omdb-service.js";

// Mock config before importing OmdbService
vi.mock("../src/config.js", () => ({
  config: {
    omdbApiKey: "test-key",
    cacheTtl: 60,
    cacheMaxKeys: 100,
    port: 8081,
    serverName: "Test Server",
    serverVersion: "1.0.0",
  },
}));

const mockSearchResponse = {
  Search: [
    {
      Title: "Inception",
      Year: "2010",
      imdbID: "tt1375666",
      Type: "movie",
      Poster: "https://example.com/poster.jpg",
    },
  ],
  totalResults: "1",
  Response: "True",
};

const mockMovieResponse = {
  Title: "Inception",
  Year: "2010",
  Rated: "PG-13",
  Released: "16 Jul 2010",
  Runtime: "148 min",
  Genre: "Action, Adventure, Sci-Fi",
  Director: "Christopher Nolan",
  Writer: "Christopher Nolan",
  Actors: "Leonardo DiCaprio, Joseph Gordon-Levitt, Elliot Page",
  Plot: "A thief who steals corporate secrets through dream-sharing technology.",
  Language: "English",
  Country: "USA, UK",
  Awards: "Won 4 Oscars.",
  Poster: "https://example.com/poster.jpg",
  Ratings: [{ Source: "Internet Movie Database", Value: "8.8/10" }],
  Metascore: "74",
  imdbRating: "8.8",
  imdbVotes: "2,000,000",
  imdbID: "tt1375666",
  Type: "movie",
  DVD: "07 Dec 2010",
  BoxOffice: "$292,576,195",
  Production: "N/A",
  Website: "N/A",
  Response: "True",
};

describe("OmdbService", () => {
  let service: OmdbService;

  beforeEach(() => {
    service = new OmdbService();
    vi.restoreAllMocks();
  });

  it("should search movies successfully", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        json: () => Promise.resolve(mockSearchResponse),
      }),
    );

    const result = await service.searchMovies("Inception");
    expect(result.Response).toBe("True");
    expect(result.Search).toHaveLength(1);
    expect(result.Search[0].Title).toBe("Inception");
    expect(result.Search[0].imdbID).toBe("tt1375666");
  });

  it("should search movies with year and type", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        json: () => Promise.resolve(mockSearchResponse),
      }),
    );

    const result = await service.searchMovies("Inception", "2010", "movie");
    expect(result.Response).toBe("True");

    const fetchCall = (fetch as ReturnType<typeof vi.fn>).mock.calls[0][0] as string;
    expect(fetchCall).toContain("y=2010");
    expect(fetchCall).toContain("type=movie");
  });

  it("should get movie by title", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        json: () => Promise.resolve(mockMovieResponse),
      }),
    );

    const result = await service.getMovieByTitle("Inception", "2010", "full");
    expect(result.Response).toBe("True");
    expect(result.Title).toBe("Inception");
    expect(result.Director).toBe("Christopher Nolan");
  });

  it("should get movie by IMDB ID", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        json: () => Promise.resolve(mockMovieResponse),
      }),
    );

    const result = await service.getMovieByImdbId("tt1375666", "short");
    expect(result.Response).toBe("True");
    expect(result.imdbID).toBe("tt1375666");
  });

  it("should cache search results", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      json: () => Promise.resolve(mockSearchResponse),
    });
    vi.stubGlobal("fetch", fetchMock);

    await service.searchMovies("Inception");
    await service.searchMovies("Inception");

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should cache movie details by title", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      json: () => Promise.resolve(mockMovieResponse),
    });
    vi.stubGlobal("fetch", fetchMock);

    await service.getMovieByTitle("Inception");
    await service.getMovieByTitle("Inception");

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("should not cache error responses", async () => {
    const errorResponse = { Response: "False", Error: "Movie not found!" };
    const fetchMock = vi.fn().mockResolvedValue({
      json: () => Promise.resolve(errorResponse),
    });
    vi.stubGlobal("fetch", fetchMock);

    await service.searchMovies("NonexistentMovie12345");
    await service.searchMovies("NonexistentMovie12345");

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
