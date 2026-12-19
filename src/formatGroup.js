export default function(grouping, thousands) {
  return function(value, width, padding = 0) {
    var i = value.length,
        t = [],
        j = 0,
        g = grouping[0],
        length = 0;

    while (i > 0 && g > 0) {
      // Only padding can be dropped when separators push the number past the width.
      if (length + g + 1 > width) g = Math.min(g, Math.max(1, width - length, i - padding));
      t.push(value.substring(i -= g, i + g));
      if ((length += g + 1) > width && i <= padding) break;
      g = grouping[j = (j + 1) % grouping.length];
    }

    return t.reverse().join(thousands);
  };
}
