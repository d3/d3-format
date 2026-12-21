import {readFileSync} from "node:fs";
import {assert, test} from "vitest";
import {formatLocale} from "d3-format";

function locale(locale) {
  return formatLocale(JSON.parse(readFileSync(`./locale/${locale}.json`, "utf8")));
}

test("formatLocale() can format numbers using bn-BD locale", () => {
  assert.strictEqual(locale("bn-BD").format("$,.2f")(1234567.89), "৳১২,৩৪,৫৬৭.৮৯");
  assert.strictEqual(locale("bn-BD").format("$,.2f")(-1234.56), "−৳১,২৩৪.৫৬");
  assert.strictEqual(locale("bn-BD").format(".0%")(0.123), "১২%");
});
