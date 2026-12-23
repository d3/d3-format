import {formatDecimalParts} from "./formatDecimal.js";

// Round x to p places after shifting the decimal point by -e, without
// introducing a floating-point rounding error by scaling x first.
export default function(x, p, e) {
  // The shortest representation can obscure which side of a power of ten
  // the input is on (e.g., 1e24 is just below 10²⁴).
  var d = formatDecimalParts(x, 21);
  if (!d) return x.toFixed(p); // ±0, ±Infinity
  var exponent = d[1],
      n = exponent - e + 1 + p, // number of significant digits
      digits;

  // Like toFixed, use exponential notation for magnitudes of 1e21 or more.
  if (exponent - e >= 21) {
    var parts = x.toExponential().split("e");
    return parts[0] + "e+" + (parts[1] - e);
  }

  if (n <= 0) {
    digits = n === 0 && d[0][0] >= "5" ? "1" : "0";
  } else {
    d = formatDecimalParts(x, n);
    digits = d[0];
    if (d[1] > exponent) digits += "0"; // rounding increased the exponent
  }

  if (!p) return digits;
  digits = digits.padStart(p + 1, "0");
  return digits.slice(0, -p) + "." + digits.slice(-p);
}
