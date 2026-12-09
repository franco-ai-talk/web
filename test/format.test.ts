import assert from "node:assert/strict";
import test from "node:test";
import { environmentLabel, formatRelativeDays, slugifyFlagKey } from "../src/lib/format.js";

test("slugifyFlagKey produces clean lowercase keys", () => {
  assert.equal(slugifyFlagKey("  Instant Search v2! "), "instant-search-v2");
  assert.equal(slugifyFlagKey("new_checkout_flow"), "new_checkout_flow");
});

test("formatRelativeDays formats recent and older timestamps", () => {
  const now = Date.UTC(2026, 11, 9, 12, 0, 0);
  assert.equal(formatRelativeDays(new Date(now - 2 * 3600 * 1000).toISOString(), now), "today");
  assert.equal(formatRelativeDays(new Date(now - 24 * 3600 * 1000).toISOString(), now), "1d ago");
  assert.equal(
    formatRelativeDays(new Date(now - 45 * 24 * 3600 * 1000).toISOString(), now),
    "45d ago",
  );
});

test("environmentLabel returns readable labels", () => {
  assert.equal(environmentLabel("production"), "Production");
  assert.equal(environmentLabel("staging"), "Staging");
  assert.equal(environmentLabel("development"), "Development");
});
