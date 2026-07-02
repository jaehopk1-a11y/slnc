import "server-only";
import fs from "fs/promises";
import path from "path";
import type { ASRequest, Equipment } from "./types";

const equipmentPath = path.join(process.cwd(), "src/data/equipment.json");
const requestsPath = path.join(process.cwd(), "src/data/requests.json");

export async function getEquipment(): Promise<Equipment[]> {
  const raw = await fs.readFile(equipmentPath, "utf8");
  return JSON.parse(raw);
}

export async function getRequests(): Promise<ASRequest[]> {
  const raw = await fs.readFile(requestsPath, "utf8");
  const list: ASRequest[] = JSON.parse(raw);
  return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function saveRequests(list: ASRequest[]): Promise<void> {
  await fs.writeFile(requestsPath, JSON.stringify(list, null, 2), "utf8");
}
