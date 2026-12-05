// Validates data/events.json. Usage: node scripts/validate-events.mjs [path]
import { readFileSync } from "node:fs";

const file = process.argv[2] || "data/events.json";
const errors = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);

const ID_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const ISO_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;
const VENUES = ["fasr", "other", "tba"];
const STATUSES = ["open", "soon", "cancelled"];
const REQUIRED = ["id", "title", "start", "end", "venue", "status"];
const OPTIONAL = ["location", "audience", "cost", "note", "councilSid", "links"];

const isObj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const isText = (v) => typeof v === "string" && v.trim() !== "" && v === v.trim();

function validDate(s) {
  if (!DATE_RE.test(s)) return false;
  const d = new Date(s + "T00:00:00Z");
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

let data;
try {
  data = JSON.parse(readFileSync(file, "utf8"));
} catch (e) {
  console.error(`${file}: cannot read or parse JSON: ${e.message}`);
  process.exit(1);
}

if (!isObj(data)) {
  err("root", "must be an object");
} else {
  for (const k of Object.keys(data)) if (!["updated", "events"].includes(k)) err("root", `unknown key "${k}"`);
  if (typeof data.updated !== "string" || !ISO_RE.test(data.updated) || Number.isNaN(Date.parse(data.updated)))
    err("updated", "must be an ISO 8601 timestamp with a time zone, e.g. 2026-12-05T16:07:12Z");
  if (!Array.isArray(data.events) || data.events.length === 0) err("events", "must be a non-empty array");
}

const seen = new Set();
(Array.isArray(data?.events) ? data.events : []).forEach((ev, i) => {
  const w = `events[${i}]${isObj(ev) && typeof ev.id === "string" ? ` (${ev.id})` : ""}`;
  if (!isObj(ev)) return err(w, "must be an object");

  for (const k of REQUIRED) if (!(k in ev)) err(w, `missing required field "${k}"`);
  for (const k of Object.keys(ev)) if (![...REQUIRED, ...OPTIONAL].includes(k)) err(w, `unknown field "${k}"`);

  if ("id" in ev) {
    if (typeof ev.id !== "string" || !ID_RE.test(ev.id)) err(w, "id must be lowercase letters, digits and dashes");
    else if (seen.has(ev.id)) err(w, "duplicate id");
    else seen.add(ev.id);
  }
  if ("title" in ev && !isText(ev.title)) err(w, "title must be non-empty text");
  for (const k of ["start", "end"])
    if (k in ev && !(typeof ev[k] === "string" && validDate(ev[k]))) err(w, `${k} must be a real date as YYYY-MM-DD`);
  if (validDate(ev.start) && validDate(ev.end) && ev.end < ev.start) err(w, "end is before start");
  if ("venue" in ev && !VENUES.includes(ev.venue)) err(w, `venue must be one of ${VENUES.join(", ")}`);
  if ("status" in ev && !STATUSES.includes(ev.status)) err(w, `status must be one of ${STATUSES.join(", ")}`);

  for (const k of ["location", "audience", "cost", "note"])
    if (k in ev && !isText(ev[k])) err(w, `${k} must be non-empty text (omit the field if unknown)`);
  if ("councilSid" in ev && !(typeof ev.councilSid === "string" && /^\d+$/.test(ev.councilSid)))
    err(w, "councilSid must be a string of digits (omit if unknown)");

  if ("links" in ev) {
    if (!Array.isArray(ev.links) || ev.links.length === 0) err(w, "links must be a non-empty array (omit if none)");
    else
      ev.links.forEach((l, j) => {
        const lw = `${w}.links[${j}]`;
        if (!isObj(l)) return err(lw, "must be an object");
        for (const k of Object.keys(l)) if (!["label", "url"].includes(k)) err(lw, `unknown field "${k}"`);
        if (!isText(l.label)) err(lw, "label must be non-empty text");
        let u;
        try {
          u = new URL(l.url);
        } catch {
          u = null;
        }
        if (typeof l.url !== "string" || !u || u.protocol !== "https:") err(lw, "url must be an absolute https:// URL");
      });
  }
});

if (errors.length) {
  console.error(`${file} has ${errors.length} problem${errors.length === 1 ? "" : "s"}:`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`${file} is valid (${data.events.length} events).`);
