import assert from "node:assert/strict";
import test from "node:test";
import {
  authorsAboveAverageLikeViewRatioPipeline,
  monthlyPublishedViewsPipeline,
  topPublishedTagsPipeline,
} from "./index.js";

test("tag pipeline counts published posts and limits results to ten", () => {
  assert.deepEqual(topPublishedTagsPipeline[0], {
    $match: { status: "published" },
  });
  assert.deepEqual(topPublishedTagsPipeline[4], { $limit: 10 });
  assert.ok(topPublishedTagsPipeline.some((stage) => "$unwind" in stage));
});

test("author pipeline excludes zero-view posts and applies the ratio threshold", () => {
  assert.deepEqual(authorsAboveAverageLikeViewRatioPipeline[0].$match, {
    status: "published",
    views: { $gt: 0 },
  });
  assert.deepEqual(
    authorsAboveAverageLikeViewRatioPipeline[3],
    { $match: { averageLikeViewRatio: { $gt: 0.05 } } },
  );
});

test("monthly pipeline selects the six-month window and groups by month", () => {
  const match = monthlyPublishedViewsPipeline[0].$match;
  const conditions = match.$expr.$and;

  assert.equal(match.status, "published");
  assert.equal(conditions[0].$gte[1].$dateSubtract.amount, 5);
  assert.ok(monthlyPublishedViewsPipeline.some((stage) => "$group" in stage));
});
