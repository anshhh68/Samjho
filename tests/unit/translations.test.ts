import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parse, TYPE, type MessageFormatElement } from "@formatjs/icu-messageformat-parser";
import { describe, expect, it } from "vitest";

/**
 * TypeScript only checks English. These tests catch a key forgotten in another language
 * (raw keys like "check.title" on screen), broken {count, plural, …} syntax, and a lost
 * placeholder or <tag> (a missing amount, or a phone number that's no longer a link).
 */
const dir = fileURLToPath(new URL("../../translations", import.meta.url));

type Messages = { [key: string]: string | Messages };

function flatten(messages: Messages, prefix = ""): Record<string, string> {
  return Object.fromEntries(
    Object.entries(messages).flatMap(([key, value]) =>
      typeof value === "string"
        ? [[prefix + key, value]]
        : Object.entries(flatten(value, `${prefix}${key}.`)),
    ),
  );
}

/** Placeholder names and tag names used in a message, e.g. ["count", "<tel>"]. */
function argumentsOf(elements: MessageFormatElement[], found = new Set<string>()): Set<string> {
  for (const element of elements) {
    if (
      element.type === TYPE.argument ||
      element.type === TYPE.number ||
      element.type === TYPE.date
    ) {
      found.add(element.value);
    } else if (element.type === TYPE.plural || element.type === TYPE.select) {
      found.add(element.value);
      for (const option of Object.values(element.options)) argumentsOf(option.value, found);
    } else if (element.type === TYPE.tag) {
      found.add(`<${element.value}>`);
      argumentsOf(element.children, found);
    }
  }
  return found;
}

const load = (file: string) =>
  flatten(JSON.parse(readFileSync(`${dir}/${file}`, "utf8")) as Messages);
const english = load("en.json");
const others = readdirSync(dir).filter((file) => file.endsWith(".json") && file !== "en.json");

describe("translations", () => {
  it("has the five other languages", () => {
    expect(others.sort()).toEqual(["bn.json", "gu.json", "hi.json", "mr.json", "ta.json"]);
  });

  it.each(others)("%s has exactly the same keys as en.json", (file) => {
    expect(Object.keys(load(file)).sort()).toEqual(Object.keys(english).sort());
  });

  it.each(["en.json", ...others])("%s: every message parses and keeps its placeholders", (file) => {
    const messages = load(file);
    for (const [key, message] of Object.entries(messages)) {
      const expected = [...argumentsOf(parse(english[key] ?? ""))].sort();
      expect([...argumentsOf(parse(message))].sort(), `${file} → ${key}`).toEqual(expected);
    }
  });
});
