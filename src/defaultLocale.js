import newLocale from "./locale.js";

var defaultDefinition;
export var format;
export var formatPrefix;

defaultLocale({
  thousands: ",",
  grouping: [3],
  currency: ["$", ""]
});

function copyDefinition(definition) {
  var copy = {};
  for (const key of ["decimal", "thousands", "percent", "minus", "nan"]) {
    const value = definition[key];
    if (value !== undefined) copy[key] = value + "";
  }
  for (const key of ["grouping", "currency", "numerals"]) {
    const value = definition[key];
    if (value !== undefined) copy[key] = value === null ? null : Array.from(value);
  }
  return copy;
}

export function formatLocale(definition) {
  return arguments.length ? newLocale(definition) : copyDefinition(defaultDefinition);
}

export default function defaultLocale(definition) {
  var copy = copyDefinition(definition),
      locale = newLocale(copy);
  defaultDefinition = copy;
  format = locale.format;
  formatPrefix = locale.formatPrefix;
  return locale;
}
