import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../public/vicson-tracker.js", import.meta.url), "utf8");
const listeners = { document: {}, window: {} };
const cookies = new Map([["vicson_analytics_consent", "accepted"]]);
const events = [];
const document = {
  currentScript: { dataset: { endpoint: "https://analytics.example.test/api/track" } },
  addEventListener: (name, callback) => { listeners.document[name] = callback; },
};
Object.defineProperty(document, "cookie", {
  get: () => [...cookies].map(([key, value]) => `${key}=${value}`).join("; "),
  set: (value) => { const [pair] = value.split(";"); const [key, entry] = pair.split("="); cookies.set(key, entry); },
});
const location = { pathname: "/", hash: "" };
const window = { addEventListener: (name, callback) => { listeners.window[name] = callback; } };
const context = {
  document,
  window,
  location,
  history: { pushState() {}, replaceState() {} },
  navigator: { userAgent: "test", sendBeacon: async (_url, blob) => events.push(JSON.parse(await blob.text())) },
  crypto: { randomUUID: () => "visitor-test-1234" },
  URL,
  Blob,
};

vm.runInNewContext(source, context);
location.hash = "#services";
listeners.window.hashchange();
location.hash = "#contact";
listeners.window.hashchange();
listeners.document.click({ target: { closest: (selector) => selector.includes("data-vicson-enquire") ? {} : null } });
await new Promise((resolve) => setTimeout(resolve, 0));

const payloads = events.map((event) => ({ event: event.event, path: event.path }));
assert.deepEqual(payloads, [
  { event: "page_view", path: "/" },
  { event: "section_view", path: "/#services" },
  { event: "section_view", path: "/#contact" },
  { event: "enquire_click", path: "/" },
]);
assert.ok(events.every((event) => !("name" in event) && !("email" in event) && !("phone" in event)));
console.log("Tracker test passed: hash navigation and Enquire clicks are recorded without customer details.");
