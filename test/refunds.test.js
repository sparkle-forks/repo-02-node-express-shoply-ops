const test = require("node:test");
const assert = require("node:assert/strict");
const { validateRefund } = require("../src/refunds");

const valid = { userId: 1, amountCents: 500, reason: "Damaged item" };

test("accepts a valid refund and the amount limits", () => {
  assert.deepEqual(validateRefund(valid), []);
  assert.deepEqual(validateRefund({ ...valid, amountCents: 1 }), []);
  assert.deepEqual(validateRefund({ ...valid, amountCents: 100000 }), []);
});

test("rejects amounts just outside the limits", () => {
  for (const amountCents of [0, -1, 100001, 1.5, "500", null]) {
    assert.deepEqual(validateRefund({ ...valid, amountCents }), [
      "amountCents must be an integer from 1 to 100000",
    ]);
  }
});

test("rejects empty and overlong reasons, and allows the maximum", () => {
  for (const reason of ["", "   ", "a".repeat(201), undefined]) {
    assert.deepEqual(validateRefund({ ...valid, reason }), ["reason must be text of 1 to 200 characters"]);
  }
  assert.deepEqual(validateRefund({ ...valid, reason: "é".repeat(200) }), []);
});

test("rejects unknown fields and bodies that are not objects", () => {
  assert.deepEqual(validateRefund({ ...valid, isAdmin: true }), ["isAdmin is not an accepted field"]);
  for (const body of [null, [], "text"]) {
    assert.deepEqual(validateRefund(body), ["body must be a JSON object"]);
  }
});

test("rejects a user id that is not a positive integer", () => {
  for (const userId of [0, -3, 2.5, "1", undefined]) {
    assert.deepEqual(validateRefund({ ...valid, userId }), ["userId must be a positive integer"]);
  }
});
