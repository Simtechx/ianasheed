import { describe, expect, it } from "vitest";
import { artists, searchTracks, tracks, tracksForArtist } from "@/data/mockData";

describe("catalog search and artist lists", () => {
  it("keeps every catalog audio key and drops stale Muhammad Mp3 New paths", () => {
    expect(tracks.length).toBe(2715);
    expect(tracks.some((t) => t.audioKey.includes("/Mp3 New/"))).toBe(false);
    expect(tracks.filter((t) => /muqit/i.test(t.artist)).length).toBe(114);
  });

  it("returns every matching Muqit track from search", () => {
    expect(searchTracks("Muqit")).toHaveLength(114);
    expect(searchTracks("Ahmed Al Muqit")).toHaveLength(19);
    expect(searchTracks("Muhammad Al Muqit")).toHaveLength(95);
  });

  it("lists the full artist collections", () => {
    const ahmed = artists.find((a) => a.name === "Ahmed Al Muqit");
    const muhammad = artists.find((a) => a.name === "Muhammad Al Muqit");
    expect(ahmed).toBeTruthy();
    expect(muhammad).toBeTruthy();
    expect(tracksForArtist(ahmed!.id)).toHaveLength(19);
    expect(tracksForArtist(muhammad!.id)).toHaveLength(95);
    expect(tracksForArtist(muhammad!.id).some((t) => t.title === "Aanoka Zawjati")).toBe(true);
  });
});
