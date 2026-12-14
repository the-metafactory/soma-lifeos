import { readFileSync } from "node:fs";
import { join } from "node:path";

interface JsonSchema {
  type?: string | string[];
  enum?: unknown[];
  pattern?: string;
  format?: string;
  minimum?: number;
  maximum?: number;
  required?: string[];
  properties?: Record<string, JsonSchema>;
  items?: JsonSchema;
}

export const SCHEMA_PATH = join(import.meta.dir, "..", "Schema", "content-schema.json");

export function loadSchema(path: string = SCHEMA_PATH): JsonSchema {
  return JSON.parse(readFileSync(path, "utf8")) as JsonSchema;
}

function typeOf(value: unknown): string {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  if (Number.isInteger(value)) return "integer";
  return typeof value;
}

const typeMatches = (allowed: string[], actual: string): boolean =>
  allowed.includes(actual) || (actual === "integer" && allowed.includes("number"));

/** Checks a value against the subset of JSON Schema draft 7 that content-schema.json uses. Returns one message per violation. */
export function validate(value: unknown, schema: JsonSchema = loadSchema(), at = "$"): string[] {
  const errors: string[] = [];
  if (schema.type) {
    const allowed = Array.isArray(schema.type) ? schema.type : [schema.type];
    const actual = typeOf(value);
    if (!typeMatches(allowed, actual)) return [`${at}: expected ${allowed.join(" or ")}, got ${actual}`];
  }
  if (value === null) return errors;
  if (schema.enum && !schema.enum.includes(value)) errors.push(`${at}: ${JSON.stringify(value)} is not one of ${schema.enum.join(", ")}`);
  if (typeof value === "string") {
    if (schema.pattern && !new RegExp(schema.pattern).test(value)) errors.push(`${at}: does not match ${schema.pattern}`);
    if (schema.format === "date-time" && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/.test(value)) {
      errors.push(`${at}: not an ISO 8601 date-time`);
    }
  }
  if (typeof value === "number") {
    if (schema.minimum !== undefined && value < schema.minimum) errors.push(`${at}: below ${schema.minimum}`);
    if (schema.maximum !== undefined && value > schema.maximum) errors.push(`${at}: above ${schema.maximum}`);
  }
  if (Array.isArray(value) && schema.items) {
    value.forEach((item, index) => errors.push(...validate(item, schema.items, `${at}[${index}]`)));
  }
  if (typeof value === "object" && !Array.isArray(value)) {
    const record = value as Record<string, unknown>;
    for (const key of schema.required ?? []) if (!(key in record)) errors.push(`${at}.${key}: required field is missing`);
    for (const [key, child] of Object.entries(schema.properties ?? {})) {
      if (key in record) errors.push(...validate(record[key], child, `${at}.${key}`));
    }
  }
  return errors;
}
