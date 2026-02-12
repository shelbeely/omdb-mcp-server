import { describe, it, expect } from "vitest";
import { formatSearchResults, formatMovieDetails } from "../src/tools.js";
import type { OmdbSearchResponse, OmdbMovie } from "../src/omdb-service.js";

describe("formatSearchResults", () => {
  it("should format successful search results", () => {
    const data: OmdbSearchResponse = {
      Search: [
        { Title: "Inception", Year: "2010", imdbID: "tt1375666", Type: "movie", Poster: "N/A" },
        { Title: "Interstellar", Year: "2014", imdbID: "tt0816692", Type: "movie", Poster: "N/A" },
      ],
      totalResults: "2",
      Response: "True",
    };

    const result = formatSearchResults(data);
    expect(result).toContain("Search Results (2 total)");
    expect(result).toContain("1. Inception (2010)");
    expect(result).toContain("tt1375666");
    expect(result).toContain("2. Interstellar (2014)");
    expect(result).toContain("tt0816692");
  });

  it("should handle no results", () => {
    const data: OmdbSearchResponse = {
      Search: [],
      totalResults: "0",
      Response: "False",
      Error: "Movie not found!",
    };

    const result = formatSearchResults(data);
    expect(result).toContain("No results found");
    expect(result).toContain("Movie not found!");
  });
});

describe("formatMovieDetails", () => {
  it("should format successful movie details", () => {
    const movie: OmdbMovie = {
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
      Poster: "N/A",
      Ratings: [{ Source: "Internet Movie Database", Value: "8.8/10" }],
      Metascore: "74",
      imdbRating: "8.8",
      imdbVotes: "2,000,000",
      imdbID: "tt1375666",
      Type: "movie",
      DVD: "N/A",
      BoxOffice: "$292,576,195",
      Production: "N/A",
      Website: "N/A",
      Response: "True",
    };

    const result = formatMovieDetails(movie);
    expect(result).toContain("🎬 Inception (2010)");
    expect(result).toContain("IMDB ID: tt1375666");
    expect(result).toContain("Rating: PG-13");
    expect(result).toContain("Runtime: 148 min");
    expect(result).toContain("Genre: Action, Adventure, Sci-Fi");
    expect(result).toContain("Director: Christopher Nolan");
    expect(result).toContain("IMDB Rating: 8.8/10");
    expect(result).toContain("Metacritic Score: 74/100");
    expect(result).toContain("dream-sharing technology");
    expect(result).toContain("Awards: Won 4 Oscars.");
  });

  it("should handle movie not found", () => {
    const movie = {
      Response: "False",
      Error: "Movie not found!",
    } as OmdbMovie;

    const result = formatMovieDetails(movie);
    expect(result).toContain("Movie not found");
  });
});
