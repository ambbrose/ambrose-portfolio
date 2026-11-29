import { readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const source = process.argv[2] || fileURLToPath(new URL("data/portfolio.json", root));
const errors = [];

function expect(condition, field, message) {
  if (!condition) errors.push(`${field}: ${message}`);
  return Boolean(condition);
}

function record(value, field) {
  return expect(value && typeof value === "object" && !Array.isArray(value), field, "expected an object");
}

function text(value, field) {
  return expect(typeof value === "string" && value.trim(), field, "expected non-empty text");
}

function fields(value, path, keys) {
  keys.forEach((key) => text(value[key], `${path}.${key}`));
}

function list(value, field, itemCheck) {
  if (value === undefined) return;
  if (!expect(Array.isArray(value), field, "expected an array")) return;
  value.forEach((item, index) => itemCheck(item, `${field}[${index}]`));
}

function records(value, field, keys, check = () => {}) {
  list(value, field, (item, path) => {
    if (!record(item, path)) return;
    fields(item, path, keys);
    check(item, path);
  });
}

function external(value, field) {
  if (value === undefined || value === "") return;
  try {
    if (typeof value === "string" && /^https?:\/\//i.test(value) && new URL(value).hostname) return;
  } catch {
    // Report invalid URLs with their JSON field name.
  }
  expect(false, field, "expected an absolute HTTP(S) URL or an empty string");
}

function asset(value, field) {
  if (value === undefined || value === "") return;
  if (typeof value === "string" && /^https?:\/\//i.test(value)) {
    external(value, field);
    return;
  }
  const isAssetPath = typeof value === "string" && value.startsWith("assets/")
    && !/[\\?#%]/.test(value) && value.split("/").every((segment) => segment && segment !== "." && segment !== "..");
  if (!expect(isAssetPath,
    field, "expected a file path under assets/ or an absolute HTTP(S) URL")) return;
  expect(statSync(new URL(value, root), { throwIfNoEntry: false })?.isFile(), field, `missing file: ${value}`);
}

function validate(data) {
  if (!record(data, "portfolio")) return;
  if (record(data.profile, "profile")) {
    const profile = data.profile;
    fields(profile, "profile", ["name", "role"]);
    expect(typeof profile.email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email),
      "profile.email", "expected an email address");
    ["github", "linkedin"].forEach((key) => external(profile[key], `profile.${key}`));
    ["photo", "resume"].forEach((key) => asset(profile[key], `profile.${key}`));
  }

  list(data.skills, "skills", text);
  list(data.metrics, "metrics", text);
  records(data.status, "status", ["label", "value"]);
  records(data.services, "services", ["title", "description"]);
  records(data.experience, "experience", ["title", "role", "description"], (item, path) => {
    list(item.highlights, `${path}.highlights`, text);
  });
  if (data.caseStudy != null && record(data.caseStudy, "caseStudy")) {
    fields(data.caseStudy, "caseStudy", ["project", "title", "problem", "role"]);
    list(data.caseStudy.built, "caseStudy.built", text);
    list(data.caseStudy.proof, "caseStudy.proof", text);
    records(data.caseStudy.requestFlow, "caseStudy.requestFlow", ["title", "detail"]);
  }
  records(data.projects, "projects", ["name", "description"], (item, path) => {
    list(item.stack, `${path}.stack`, text);
    list(item.preview, `${path}.preview`, text);
    external(item.liveUrl, `${path}.liveUrl`);
    external(item.repoUrl, `${path}.repoUrl`);
    asset(item.image, `${path}.image`);
    if (item.caseStudyId !== undefined && item.caseStudyId !== "") {
      expect(item.caseStudyId === "case-study" && data.caseStudy, `${path}.caseStudyId`, "expected an existing case study");
    }
  });
}

try {
  validate(JSON.parse(readFileSync(source, "utf8")));
} catch (error) {
  errors.push(`Could not validate portfolio content: ${error.message}`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log("Portfolio content is valid.");
}
