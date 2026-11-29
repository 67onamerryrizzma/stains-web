/* Reads SERVERS_URL. The response shape is assumed: see README.md. */
import { SERVERS_URL } from "@/config";

export interface Server { name: string; iconUrl: string; members: number; badge?: string }

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown) => (typeof v === "string" ? v : "");

export function parseServers(data: unknown): Server[] {
  const list = Array.isArray(data) ? data : isObj(data) ? (data.servers ?? data.guilds ?? data.data) : [];
  if (!Array.isArray(list)) return [];
  return list.filter(isObj).flatMap((s) => {
    const name = str(s.name);
    const members = s.members ?? s.memberCount ?? s.member_count;
    if (!name || typeof members !== "number") return [];
    return [{ name, members, iconUrl: str(s.iconUrl ?? s.icon_url ?? s.icon), badge: str(s.badge) || undefined }];
  });
}

export async function fetchServers(): Promise<Server[]> {
  const res = await fetch(SERVERS_URL);
  if (!res.ok) throw new Error(`API ${res.status}`);
  return parseServers(await res.json());
}
