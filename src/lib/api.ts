/*
 * Reads the three API endpoints. The parsers accept several common response shapes.
 * If your API differs, this is the only file you should need to change.
 * See README.md for the expected formats.
 */
import { API_URL, HIDDEN_GROUPS, SERVERS_URL, STATUS_URL } from "../config";

export interface Command {
  name: string;
  group: string;
  description: string;
  usage: string;
  aliases: string[];
}

export interface Shard {
  id: string;
  online: boolean | null;
  latency: number | null;
  servers: number | null;
}

export interface Status {
  online: boolean | null;
  latency: number | null;
  uptime: string | null;
  servers: number | null;
  users: number | null;
  shards: Shard[];
}

export interface Server {
  name: string;
  iconUrl: string;
  members: number;
  badge?: string;
}

type Obj = Record<string, unknown>;

const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);

const text = (...values: unknown[]): string => {
  const found = values.find((v) => typeof v === "string" && v.trim() !== "");
  return typeof found === "string" ? found.trim() : "";
};

const num = (...values: unknown[]): number | null => {
  const found = values.find((v) => typeof v === "number" && Number.isFinite(v));
  return typeof found === "number" ? found : null;
};

const state = (v: unknown): boolean | null => {
  if (typeof v === "boolean") return v;
  if (typeof v !== "string") return null;
  const s = v.toLowerCase();
  if (["online", "ok", "operational", "ready", "up"].includes(s)) return true;
  if (["offline", "down", "disconnected"].includes(s)) return false;
  return null;
};

async function getJson(url: string): Promise<unknown> {
  const res = await fetch(url, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`${url} returned ${res.status}`);
  return res.json();
}

export function parseCommands(data: unknown): Command[] {
  const out: Command[] = [];
  const hidden = new Set(HIDDEN_GROUPS.map((g) => g.toLowerCase()));

  const add = (raw: unknown, fallbackGroup: string): void => {
    if (!isObj(raw)) return;
    const name = text(raw.name, raw.command, raw.qualified_name);
    if (!name || raw.hidden === true) return;
    const group = text(raw.group, raw.category, raw.cog, raw.module, fallbackGroup) || "Other";
    if (hidden.has(group.toLowerCase())) return;
    out.push({
      name,
      group,
      description: text(raw.description, raw.help, raw.brief),
      usage: text(raw.usage, raw.syntax, raw.signature),
      aliases: Array.isArray(raw.aliases) ? raw.aliases.filter((a): a is string => typeof a === "string") : [],
    });
  };

  const walk = (node: unknown, group: string): void => {
    if (Array.isArray(node)) {
      for (const item of node) {
        if (isObj(item) && Array.isArray(item.commands)) walk(item.commands, text(item.name, item.group, item.category));
        else add(item, group);
      }
      return;
    }
    if (!isObj(node)) return;
    const nested = node.commands ?? node.groups ?? node.categories ?? node.data;
    if (nested !== undefined) return walk(nested, group);
    // Object keyed by group name: { "Moderation": [ ... ] }
    for (const [key, value] of Object.entries(node)) {
      if (Array.isArray(value)) walk(value, key);
    }
  };

  walk(data, "");
  return out.sort((a, b) => a.group.localeCompare(b.group) || a.name.localeCompare(b.name));
}

function formatUptime(value: unknown): string | null {
  if (typeof value === "string") return value || null;
  if (typeof value !== "number" || value < 0) return null;
  const days = Math.floor(value / 86400);
  const hours = Math.floor((value % 86400) / 3600);
  const minutes = Math.floor((value % 3600) / 60);
  return days ? `${days}d ${hours}h` : hours ? `${hours}h ${minutes}m` : `${minutes}m`;
}

export function parseStatus(data: unknown): Status {
  if (!isObj(data)) throw new Error("Unexpected status response");
  const shards = Array.isArray(data.shards) ? data.shards.filter(isObj) : [];
  const status: Status = {
    online: state(data.online ?? data.status),
    latency: num(data.latency, data.ping),
    uptime: formatUptime(data.uptime),
    servers: num(data.servers, data.guilds, data.server_count, data.guild_count),
    users: num(data.users, data.members, data.user_count, data.member_count),
    shards: shards.map((s, i) => ({
      id: String(s.id ?? s.shard_id ?? i),
      online: state(s.online ?? s.status),
      latency: num(s.latency, s.ping),
      servers: num(s.servers, s.guilds, s.guild_count),
    })),
  };
  const empty = [status.online, status.latency, status.uptime, status.servers, status.users].every((v) => v === null);
  if (empty && status.shards.length === 0) throw new Error("Unexpected status response");
  return status;
}

export function parseServers(data: unknown): Server[] {
  const list = Array.isArray(data) ? data : isObj(data) ? (data.servers ?? data.guilds ?? data.data) : [];
  if (!Array.isArray(list)) return [];
  return list.filter(isObj).flatMap((s) => {
    const name = text(s.name);
    const members = num(s.members, s.memberCount, s.member_count);
    if (!name || members === null) return [];
    return [{ name, members, iconUrl: text(s.iconUrl, s.icon_url, s.icon), badge: text(s.badge) || undefined }];
  });
}

export const fetchCommands = async (): Promise<Command[]> => parseCommands(await getJson(API_URL));
export const fetchStatus = async (): Promise<Status> => parseStatus(await getJson(STATUS_URL));
export const fetchServers = async (): Promise<Server[]> => parseServers(await getJson(SERVERS_URL));
