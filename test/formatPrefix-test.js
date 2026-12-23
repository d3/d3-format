import {assert, test} from "vitest";
import {format, formatLocale, formatPrefix} from "d3-format";

test("formatPrefix rounds the original value before shifting the decimal point", () => {
  const f = formatPrefix(",.2", 1e3);
  assert.strictEqual(f(1555), "1.56k");
  assert.strictEqual(f(-1555), "−1.56k");
  assert.strictEqual(f(1554.9999999999998), "1.55k");
  assert.strictEqual(f(1555.0000000000002), "1.56k");
  assert.strictEqual(formatPrefix(".2", -1e3)(1555), "1.56k");
  assert.strictEqual(formatPrefix(".2", 1)(1.555), "1.55");
  assert.strictEqual(format(".2f")(1.555), "1.55");
});

test("formatPrefix agrees with automatic SI rounding for every prefix", () => {
  const f = format(".3s");
  for (let e = -24; e <= 24; e += 3) {
    const x = +("1.555e" + e);
    const fp = formatPrefix(".2", +("1e" + e));
    assert.strictEqual(fp(x), f(x));
    assert.strictEqual(fp(-x), f(-x));
  }
});

test("formatPrefix rounds across powers of ten without changing the prefix", () => {
  const f = formatPrefix(",.2", 1e3);
  assert.strictEqual(f(4.999999999999999), "0.00k");
  assert.strictEqual(f(5), "0.01k");
  assert.strictEqual(f(95), "0.10k");
  assert.strictEqual(f(995), "1.00k");
  assert.strictEqual(f(999.5), "1.00k");
  assert.strictEqual(f(999995), "1,000.00k");
  assert.strictEqual(formatPrefix(".0", 1e3)(500), "1k");
  assert.strictEqual(formatPrefix(".0", 1e-3)(0.0045), "4m");
});

test("formatPrefix preserves the original number at high precision", () => {
  assert.strictEqual(formatPrefix(".20", 1e3)(1555), "1.55500000000000000000k");
  assert.strictEqual(formatPrefix(".20", 1e3)(1e23), "99999999999999991611.39200000000000000000k");
  assert.strictEqual(formatPrefix(".20", 1e-3)(0.001), "1.00000000000000002082m");
  assert.strictEqual(formatPrefix(".20", 1e24)(1e24), "0.99999999999999998322Y");
  assert.strictEqual(formatPrefix(".20", 1e-24)(1e-24), "0.99999999999999992370y");
});

test("formatPrefix shifts the exponent for results too large for fixed notation", () => {
  assert.strictEqual(formatPrefix(".2", 1e9)(1e30), "1e+21G");
  assert.strictEqual(formatPrefix(".2", 1e-3)(1.25e20), "1.25e+23m");
});

test("formatPrefix preserves signs, zeros and non-finite values", () => {
  const f = formatPrefix(".2", 1e3);
  assert.strictEqual(f(0), "0.00k");
  assert.strictEqual(f(-0), "0.00k");
  assert.strictEqual(f(-1), "0.00k");
  assert.strictEqual(formatPrefix("+.2", 1e3)(-0), "−0.00k");
  assert.strictEqual(f(NaN), "NaNk");
  assert.strictEqual(f(Infinity), "Infinityk");
  assert.strictEqual(f(-Infinity), "−Infinityk");
});

test("formatPrefix returns NaN for zero or non-finite reference values", () => {
  for (const reference of [0, -0, NaN, Infinity, -Infinity]) {
    assert.strictEqual(formatPrefix(".2", reference)(-1555), "NaN");
  }
});

test("formatPrefix uses fixed precision regardless of the specified type", () => {
  for (const type of "bcdefgnoprsxX%") {
    assert.strictEqual(formatPrefix(".2" + type, 1e3)(1555), "1.56k");
  }
});

test("formatPrefix localizes the rounded result", () => {
  const locale = formatLocale({decimal: ",", thousands: ".", grouping: [3]});
  assert.strictEqual(locale.formatPrefix("(,.2~s", 1e3)(-999995), "(1.000k)");
  assert.strictEqual(locale.formatPrefix(".2", 1e3)(1555), "1,56k");
});

test("formatPrefix(\",.0s\", value)(number) formats with the SI prefix appropriate to the specified value", () => {
  assert.strictEqual(formatPrefix(",.0s", 1e-6)(.00042), "420µ");
  assert.strictEqual(formatPrefix(",.0s", 1e-6)(.0042), "4,200µ");
});

test("formatPrefix(\",.3s\", value)(number) formats with the SI prefix appropriate to the specified value", () => {
  assert.strictEqual(formatPrefix(",.3s", 1e-3)(.00042), "0.420m");
});

test("formatPrefix(\",.0s\", value)(number) uses yocto for very small reference values", () => {
  assert.strictEqual(formatPrefix(",.0s", 1e-27)(1e-24), "1y");
});

test("formatPrefix(\",.0s\", value)(number) uses yotta for very small reference values", () => {
  assert.strictEqual(formatPrefix(",.0s", 1e27)(1e24), "1Y");
});

test("formatPrefix(\" $12,.1s\", value)(number) formats with the specified SI prefix", () => {
  // The fixed length of 12 is inclusive of the unit 'M'
  const f = formatPrefix(" $12,.1s", 1e6);
  assert.strictEqual(f(-42e6),  "     −$42.0M");
  assert.strictEqual(f(+4.2e6), "       $4.2M");
});

test("formatPrefix(\" $12,.1s\", value)(number) matches format(\" $12,.2s\")(number) when the units are the same", () => {
  // The fixed length of 12 is inclusive of the unit 'M'
  const fp = formatPrefix(" $12,.1s", 1e6);
  const f = format(" $12,.2s");
  assert.strictEqual(fp(+4.2e6), "       $4.2M");
  assert.strictEqual(f(+4.2e6),  "       $4.2M");
});

test("formatPrefix(\"($~s\", value)(number) formats with the SI prefix inside parentheses", () => {
  assert.strictEqual(formatPrefix("($~s", 1e3)(1e3), "$1k");
  assert.strictEqual(formatPrefix("($~s", 1e3)(-1e3), "($1k)");
});
