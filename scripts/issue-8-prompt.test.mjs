import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PROMPT_ID = "gh_8";
const ISSUE_URL = "https://github.com/AtlasCloudAI/awesome-seedance-2.5-prompts-skills/issues/8";
const TITLE = "Ultimate Racing Rush: Mustang Drift, Dodge Power, Formula Crash & Extreme Mountain Bike";
const OUTPUT_URL = "https://chatgpt.com/share/6a89c8aa-8ae8-83ea-a215-4c76c8d399a6?ogimg=plain";

const AUTOMOTIVE_BY_LOCALE = {
  ar: "سيارات",
  de: "Automobile",
  en: "Automotive",
  es: "Automóviles",
  fr: "Automobile",
  hi: "ऑटोमोबाइल",
  id: "Otomotif",
  it: "Automobili",
  ja: "自動車",
  ko: "자동차",
  nl: "Auto's",
  pl: "Motoryzacja",
  pt: "Automóveis",
  ru: "Автомобили",
  sv: "Bilar",
  th: "รถยนต์",
  tr: "Otomobil",
  vi: "Ô Tô",
  "zh-TW": "汽車",
  zh: "汽车",
};

function readJson(relativePath) {
  return JSON.parse(fs.readFileSync(path.join(root, relativePath), "utf8"));
}

function assertSubmission(record, locale) {
  assert.equal(record.id, PROMPT_ID);
  assert.equal(record.title, TITLE);
  assert.equal(record.author_name, "Mora");
  assert.equal(record.source_platform, "community");
  assert.equal(record.source_link, ISSUE_URL);
  assert.equal(record.language, locale);
  assert.equal(record.category, AUTOMOTIVE_BY_LOCALE[locale]);
  assert.equal(record.featured, false);
  assert.equal(record.video_url, "");
  assert.equal(record.source_meta?.submission_output_url, OUTPUT_URL);
  assert.match(record.prompt, /SCENE 1 — EXTREME MUSTANG MOUNTAIN DRIFT/);
  assert.match(record.prompt, /SCENE 4 — EXTREME MOUNTAIN BIKE JUMP/);
  assert.match(record.prompt, /The crash must remain non-graphic/);
  assert.match(record.prompt, /Aspect ratio: 9:16 vertical/);
  assert.equal(record.description.includes("extreme motorsport"), true);
}

test("issue 8 prompt is in the English catalog and prompts.json prefix", () => {
  const english = readJson("data/prompts_by_locale/en.json");
  const prompts = readJson("data/prompts.json");
  const record = english.find((prompt) => prompt.id === PROMPT_ID);
  assert.ok(record, `missing ${PROMPT_ID} in en.json`);
  assertSubmission(record, "en");
  assert.deepEqual(prompts.slice(0, english.length), english);
  const fromMaster = prompts.find((prompt) => prompt.id === PROMPT_ID);
  assert.deepEqual(fromMaster, record);
});

test("issue 8 prompt is present in every locale with the localized Automotive category", () => {
  const localeDir = path.join(root, "data", "prompts_by_locale");
  const files = fs.readdirSync(localeDir).filter((name) => name.endsWith(".json"));
  assert.equal(files.length, Object.keys(AUTOMOTIVE_BY_LOCALE).length);
  for (const file of files) {
    const locale = file.replace(/\.json$/, "");
    const prompts = readJson(path.join("data", "prompts_by_locale", file));
    const matches = prompts.filter((prompt) => prompt.id === PROMPT_ID);
    assert.equal(matches.length, 1, `${file} should contain exactly one ${PROMPT_ID}`);
    assertSubmission(matches[0], locale);
  }
});

test("issue 8 prompt is published in the generated English README", () => {
  const readme = fs.readFileSync(path.join(root, "README.md"), "utf8");
  assert.match(readme, new RegExp(TITLE.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.match(readme, /SCENE 4 — EXTREME MOUNTAIN BIKE JUMP/);
  assert.match(readme, /\*\*Author:\*\* Mora/);
});
