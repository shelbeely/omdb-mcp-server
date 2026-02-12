import NodeCache from "node-cache";
import { config } from "./config.js";

export interface OmdbRating {
  Source: string;
  Value: string;
}

export interface OmdbMovie {
  Title: string;
  Year: string;
  Rated: string;
  Released: string;
  Runtime: string;
  Genre: string;
  Director: string;
  Writer: string;
  Actors: string;
  Plot: string;
  Language: string;
  Country: string;
  Awards: string;
  Poster: string;
  Ratings: OmdbRating[];
  Metascore: string;
  imdbRating: string;
  imdbVotes: string;
  imdbID: string;
  Type: string;
  DVD: string;
  BoxOffice: string;
  Production: string;
  Website: string;
  Response: string;
  Error?: string;
}

export interface OmdbSearchItem {
  Title: string;
  Year: string;
  imdbID: string;
  Type: string;
  Poster: string;
}

export interface OmdbSearchResponse {
  Search: OmdbSearchItem[];
  totalResults: string;
  Response: string;
  Error?: string;
}

export class OmdbService {
  private readonly apiKey: string;
  private readonly cache: NodeCache;
  private readonly baseUrl = "https://www.omdbapi.com/";

  constructor() {
    this.apiKey = config.omdbApiKey;
    this.cache = new NodeCache({
      stdTTL: config.cacheTtl,
      maxKeys: config.cacheMaxKeys,
    });
  }

  async searchMovies(
    title: string,
    year?: string,
    type?: string,
  ): Promise<OmdbSearchResponse> {
    const params = new URLSearchParams({ apikey: this.apiKey, s: title });
    if (year) params.set("y", year);
    if (type) params.set("type", type);

    const cacheKey = `search:${params.toString()}`;
    const cached = this.cache.get<OmdbSearchResponse>(cacheKey);
    if (cached) return cached;

    const response = await fetch(`${this.baseUrl}?${params.toString()}`);
    const data = (await response.json()) as OmdbSearchResponse;
    if (data.Response === "True") {
      this.cache.set(cacheKey, data);
    }
    return data;
  }

  async getMovieByTitle(
    title: string,
    year?: string,
    plot?: string,
  ): Promise<OmdbMovie> {
    const params = new URLSearchParams({ apikey: this.apiKey, t: title });
    if (year) params.set("y", year);
    if (plot) params.set("plot", plot);

    const cacheKey = `title:${params.toString()}`;
    const cached = this.cache.get<OmdbMovie>(cacheKey);
    if (cached) return cached;

    const response = await fetch(`${this.baseUrl}?${params.toString()}`);
    const data = (await response.json()) as OmdbMovie;
    if (data.Response === "True") {
      this.cache.set(cacheKey, data);
    }
    return data;
  }

  async getMovieByImdbId(
    imdbId: string,
    plot?: string,
  ): Promise<OmdbMovie> {
    const params = new URLSearchParams({ apikey: this.apiKey, i: imdbId });
    if (plot) params.set("plot", plot);

    const cacheKey = `imdb:${params.toString()}`;
    const cached = this.cache.get<OmdbMovie>(cacheKey);
    if (cached) return cached;

    const response = await fetch(`${this.baseUrl}?${params.toString()}`);
    const data = (await response.json()) as OmdbMovie;
    if (data.Response === "True") {
      this.cache.set(cacheKey, data);
    }
    return data;
  }
}
