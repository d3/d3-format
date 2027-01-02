import {assert, test} from "vitest";
import {format, formatPrefix, formatLocale, formatDefaultLocale} from "d3-format";

const enUs = {
  decimal: ".",
  thousands: ",",
  grouping: [3],
  currency: ["$", ""]
};

const frFr = {
  decimal: ",",
  thousands: ".",
  grouping: [3],
  currency: ["", "\u00a0€"],
  percent: "\u202f%"
};

test("formatLocale() lets you customize a copy of the default definition", () => {
  const definition = formatLocale();
  definition.minus = "-";
  assert.strictEqual(formatLocale(definition).format(",.2f")(-1234.5), "-1,234.50");
  assert.strictEqual(format(",.2f")(-1234.5), "−1,234.50");
  assert.strictEqual(formatLocale().minus, undefined);
});

test("formatLocale() snapshots the installed definition and its arrays", () => {
  const definition = {...frFr, grouping: [3], currency: ["", " €"], numerals: Array.from("0123456789")};
  formatDefaultLocale(definition);
  try {
    definition.decimal = ".";
    definition.grouping[0] = 2;
    const copy = formatLocale();
    copy.currency[1] = " £";
    copy.numerals[1] = "I";
    assert.strictEqual(formatLocale(formatLocale()).format("$,.2f")(1234.5), "1.234,50 €");
    assert.strictEqual(format("$,.2f")(1234.5), "1.234,50 €");
  } finally {
    formatDefaultLocale(enUs);
  }
});

test("formatDefaultLocale(definition) returns the new default locale", () => {
  const locale = formatDefaultLocale(frFr);
  try {
    assert.strictEqual(locale.format("$,.2f")(12345678.90), "12.345.678,90 €");
    assert.strictEqual(locale.format(",.0%")(12345678.90), "1.234.567.890\u202f%");
  } finally {
    formatDefaultLocale(enUs);
  }
});

test("formatDefaultLocale(definition) affects format", () => {
  const locale = formatDefaultLocale(frFr);
  try {
    assert.strictEqual(format, locale.format);
    assert.strictEqual(format("$,.2f")(12345678.90), "12.345.678,90 €");
  } finally {
    formatDefaultLocale(enUs);
  }
});

test("formatDefaultLocale(definition) affects formatPrefix", () => {
  const locale = formatDefaultLocale(frFr);
  try {
    assert.strictEqual(formatPrefix, locale.formatPrefix);
    assert.strictEqual(formatPrefix(",.2", 1e3)(12345678.90), "12.345,68k");
  } finally {
    formatDefaultLocale(enUs);
  }
});
