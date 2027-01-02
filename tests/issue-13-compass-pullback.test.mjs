import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PROMPT_ID = "sd25cam_025";
const ENGLISH_PROMPT =
  "Start close on a brass compass in an open palm, then dolly back to reveal a hiker on a ridge at sunrise. One continuous move that ends on a stable wide shot. Wind, distant birds.";
const CHINESE_PROMPT =
  "从摊开的掌心里一枚黄铜指南针的特写开始，然后向后移动镜头，展现日出时山脊上的一名徒步者。镜头连续运动，最后停在稳定的远景。风声，远处的鸟鸣。";
const VIDEO_URL = "https://seedanceai.dev/media/samples/seedance-camera-25.mp4";
const SOURCE_LINK = "https://seedanceai.dev/seedance-2-5-prompt-guide#task-camera-25";
const AUTHOR = "Seedance AI (@maomaotocome)";

function readJson(relativePath) {
  return JSON.parse(fs.readFileSync(path.join(root, relativePath), "utf8"));
}

function findPrompt(records) {
  return records.find((record) => record.id === PROMPT_ID);
}

test("issue 13 compass pullback is in the English catalog", () => {
  const prompts = readJson("data/prompts.json");
  const english = readJson("data/prompts_by_locale/en.json");
  const fromMaster = findPrompt(prompts);
  const fromLocale = findPrompt(english);

  assert.ok(fromMaster, `missing ${PROMPT_ID} in data/prompts.json`);
  assert.ok(fromLocale, `missing ${PROMPT_ID} in data/prompts_by_locale/en.json`);
  assert.deepEqual(fromMaster, fromLocale);
  assert.equal(fromLocale.prompt, ENGLISH_PROMPT);
  assert.equal(fromLocale.title, "From a brass compass to a sunrise ridge in one continuous pullback");
  assert.equal(fromLocale.category, "One-Take Cinematography");
  assert.equal(fromLocale.video_url, VIDEO_URL);
  assert.equal(fromLocale.source_link, SOURCE_LINK);
  assert.equal(fromLocale.author_name, AUTHOR);
  assert.equal(fromLocale.author_link, "https://seedanceai.dev/");
  assert.equal(fromLocale.source_platform, "community");
  assert.equal(fromLocale.language, "en");
  assert.equal(fromLocale.featured, false);
  assert.deepEqual(fromLocale.reference_images, []);
  assert.match(fromLocale.description, /0\.8s/);
  assert.match(fromLocale.description, /7\.2s/);
});

test("issue 13 compass pullback keeps one record per locale", () => {
  const localeDir = path.join(root, "data", "prompts_by_locale");
  const files = fs.readdirSync(localeDir).filter((name) => name.endsWith(".json"));
  assert.ok(files.length >= 2);

  for (const fileName of files) {
    const records = readJson(path.join("data", "prompts_by_locale", fileName));
    const matches = records.filter((record) => record.id === PROMPT_ID);
    assert.equal(matches.length, 1, `${fileName} should contain exactly one ${PROMPT_ID}`);

    const record = matches[0];
    const anchor = records.find((item) => item.id === "sd25off_02");
    assert.ok(anchor, `${fileName} missing One-Take anchor sd25off_02`);
    assert.equal(record.category, anchor.category, `${fileName} category`);
    assert.equal(record.language, anchor.language, `${fileName} language`);
    assert.equal(record.video_url, VIDEO_URL);
    assert.equal(record.source_link, SOURCE_LINK);
    assert.equal(record.author_name, AUTHOR);
    assert.equal(record.source_platform, "community");
    assert.equal(record.featured, false);
    assert.ok(record.prompt.length > 0);
    assert.ok(record.title.length > 0);
    assert.ok(record.description.length > 0);
  }
});

test("issue 13 compass pullback is published in the generated READMEs", () => {
  const english = fs.readFileSync(path.join(root, "README.md"), "utf8");
  const chinese = fs.readFileSync(path.join(root, "i18n", "README_zh.md"), "utf8");
  assert.match(english, /From a brass compass to a sunrise ridge in one continuous pullback/);
  assert.match(english, /seedance-camera-25\.mp4/);
  assert.match(english, /\| Total Prompts \| \*\*151\*\* \|/);
  assert.match(chinese, /从掌心的指南针后拉到日出山脊/);
  assert.match(chinese, /黄铜指南针/);
});

test("issue 13 Chinese prompt matches the submitted translation", () => {
  const simplified = findPrompt(readJson("data/prompts_by_locale/zh.json"));
  const traditional = findPrompt(readJson("data/prompts_by_locale/zh-TW.json"));
  assert.ok(simplified);
  assert.ok(traditional);
  assert.equal(simplified.prompt, CHINESE_PROMPT);
  assert.equal(simplified.title, "从掌心的指南针后拉到日出山脊");
  assert.equal(traditional.title, "從掌心的指南針後拉到日出山脊");
  assert.match(traditional.prompt, /黃銅指南針/);
  assert.doesNotMatch(traditional.prompt, /黄铜/);
});
