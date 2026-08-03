import Papa from "papaparse";
import { isThreePointer, passerZoneFor, shotDistance, zoneForShot } from "./court";
import type { Shot, ShotCsvRow } from "../types/shot";

function parseBool(value: string): boolean {
  const v = value.trim().toUpperCase();
  return v === "TRUE" || v === "1" || v === "T";
}

function parseNum(value: string): number {
  const n = Number(value);
  if (!Number.isFinite(n)) {
    throw new Error(`Expected number, got "${value}"`);
  }
  return n;
}

/** Empty / missing CSV cells become null instead of throwing. */
function parseOptionalNum(value: string | undefined | null): number | null {
  if (value == null) return null;
  const trimmed = String(value).trim();
  if (!trimmed) return null;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : null;
}

function enrichRow(row: ShotCsvRow, index: number): Shot {
  const x = parseNum(row.x);
  const y = parseNum(row.y);
  const dist = shotDistance(x, y);
  const three = isThreePointer(x, y);

  const passerX = parseOptionalNum(row.passer_x);
  const passerY = parseOptionalNum(row.passer_y);
  const hasPasser = passerX != null && passerY != null;

  return {
    id: `${row.shooter_id}-${index}`,
    shooterId: row.shooter_id,
    shooterName: row.shooter_name,
    year: parseNum(row.year),
    month: parseNum(row.month),
    day: parseNum(row.day),
    period: parseNum(row.period),
    shotClock: parseNum(row.shot_clock),
    x,
    y,
    made: parseBool(row.outcome),
    assisted: parseBool(row.assisted),
    contested: parseBool(row.contested),
    contestLevel: row.contest_level || "unknown",
    catchAndShoot: parseBool(row.catch_and_shoot),
    dribblesBefore: parseNum(row.dribbles_before),
    shotType: row.shot_type,
    complexShotType: row.complex_shot_type,
    isThree: three,
    shotValue: three ? "3PT" : "2PT",
    dist,
    zone: zoneForShot(three, dist, y),
    passerX,
    passerY,
    hasPasser,
    passDistance: hasPasser ? Math.hypot(x - passerX!, y - passerY!) : null,
    passerZone: hasPasser ? passerZoneFor(passerX!, passerY!) : null,
  };
}

export async function loadShots(url = "/data/shots.csv"): Promise<Shot[]> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to load shot data (${response.status} ${response.statusText})`);
  }

  const text = await response.text();
  const parsed = Papa.parse<ShotCsvRow>(text, {
    header: true,
    skipEmptyLines: true,
  });

  if (parsed.errors.length > 0) {
    const first = parsed.errors[0];
    throw new Error(`CSV parse error: ${first.message} (row ${first.row ?? "?"})`);
  }

  if (!parsed.data.length) {
    throw new Error("Shot data file is empty");
  }

  const shots: Shot[] = [];
  const rowErrors: string[] = [];

  parsed.data.forEach((row, index) => {
    if (!row.shooter_id || !row.shooter_name) return;
    try {
      shots.push(enrichRow(row, index));
    } catch (err) {
      rowErrors.push(`Row ${index + 2}: ${err instanceof Error ? err.message : String(err)}`);
    }
  });

  if (!shots.length) {
    throw new Error(
      rowErrors.length
        ? `No valid shots parsed. First error: ${rowErrors[0]}`
        : "No valid shots parsed from CSV",
    );
  }

  if (rowErrors.length > 0) {
    console.warn(`Skipped ${rowErrors.length} malformed rows`, rowErrors.slice(0, 5));
  }

  return shots;
}
