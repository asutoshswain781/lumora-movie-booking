import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaClient } from "@prisma/client";
import { randomUUID } from "node:crypto";

const db = new PrismaClient();
const key = randomUUID();
let userId = "", cityId = "", cinemaId = "", screenId = "", seatId = "", movieId = "", showId = "";

beforeAll(async () => {
  const user = await db.user.create({ data: { name: "Concurrent test", email: `${key}@test.local`, passwordHash: "test-only" } }); userId = user.id;
  const city = await db.city.create({ data: { name: `Test ${key.slice(0, 6)}`, state: "Test" } }); cityId = city.id;
  const cinema = await db.cinema.create({ data: { name: `Cinema ${key.slice(0, 6)}`, address: "Test address", cityId } }); cinemaId = cinema.id;
  const screen = await db.screen.create({ data: { name: "Screen 1", cinemaId } }); screenId = screen.id;
  const seat = await db.seat.create({ data: { screenId, rowLabel: "A", seatNumber: 1, type: "GOLD" } }); seatId = seat.id;
  const movie = await db.movie.create({ data: { title: `Test ${key.slice(0, 6)}`, slug: `test-${key}`, synopsis: "A film created for a test.", runtimeMinutes: 90, certificate: "U", posterUrl: "https://picsum.photos/1", backdropUrl: "https://picsum.photos/2", releaseDate: new Date() } }); movieId = movie.id;
  const show = await db.show.create({ data: { movieId, screenId, startTime: new Date(Date.now() + 86_400_000), endTime: new Date(Date.now() + 90_000_000), format: "TWO_D", language: "ENGLISH", basePrice: 20_000 } }); showId = show.id;
});

afterAll(async () => {
  if (showId) await db.seatHold.deleteMany({ where: { showId } });
  if (showId) await db.show.delete({ where: { id: showId } });
  if (seatId) await db.seat.delete({ where: { id: seatId } });
  if (screenId) await db.screen.delete({ where: { id: screenId } });
  if (cinemaId) await db.cinema.delete({ where: { id: cinemaId } });
  if (cityId) await db.city.delete({ where: { id: cityId } });
  if (movieId) await db.movie.delete({ where: { id: movieId } });
  if (userId) await db.user.delete({ where: { id: userId } });
  await db.$disconnect();
});

describe("seat hold uniqueness", () => {
  it("allows only one concurrent reservation for the same show and seat", async () => {
    const attempts = await Promise.allSettled([1, 2].map(i => db.seatHold.create({ data: { holdToken: `${key}-${i}`, showId, seatId, userId, expiresAt: new Date(Date.now() + 420_000) } })));
    expect(attempts.filter(a => a.status === "fulfilled")).toHaveLength(1);
    expect(await db.seatHold.count({ where: { showId, seatId } })).toBe(1);
  });
});
