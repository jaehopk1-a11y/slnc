import "server-only";
import fs from "fs/promises";
import path from "path";
import type { ASRequest, Equipment } from "./types";
import { redis } from "./redis";

const equipmentPath = path.join(process.cwd(), "src/data/equipment.json");
const requestsPath = path.join(process.cwd(), "src/data/requests.json");
const REQUESTS_KEY = "slnc:as-requests";

export async function getEquipment(): Promise<Equipment[]> {
  const raw = await fs.readFile(equipmentPath, "utf8");
  return JSON.parse(raw);
}

export async function getRequests(): Promise<ASRequest[]> {
  const list = redis
    ? ((await redis.get<ASRequest[]>(REQUESTS_KEY)) ?? [])
    : (JSON.parse(await fs.readFile(requestsPath, "utf8")) as ASRequest[]);
  return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function saveRequests(list: ASRequest[]): Promise<void> {
  if (redis) {
    await redis.set(REQUESTS_KEY, list);
    return;
  }
  await fs.writeFile(requestsPath, JSON.stringify(list, null, 2), "utf8");
}
