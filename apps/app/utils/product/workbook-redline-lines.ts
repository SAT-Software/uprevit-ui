const VALUE_GAP = 8;

/**
 * Counts the lines a cell needs, so its row can grow to fit in redline view.
 * Rows are virtualized, so the height has to be known before the cell is on screen.
 */
export function createRedlineLineCounter() {
  const context = document.createElement("canvas").getContext("2d");
  const { fontFamily } = getComputedStyle(document.body);

  return (
    cellValues: unknown[],
    width: number,
    font: string,
    format: (value: string) => string = (value) => value,
  ) => {
    if (!context) return 2;
    context.font = `${font} ${fontFamily}`;
    const measure = (text: string) => context.measureText(text).width;

    const countLines = (text: string) => {
      let lines = 1;
      let used = 0;
      for (const [index, word] of text.split(" ").entries()) {
        const wordWidth = measure(word);
        const next = index ? used + measure(" ") + wordWidth : wordWidth;
        if (next <= width) {
          used = next;
          continue;
        }
        if (used) lines += 1;
        const extra = Math.max(0, Math.ceil(wordWidth / (width * 0.9)) - 1);
        lines += extra;
        used = extra ? width : wordWidth;
      }
      return lines;
    };

    const values = cellValues
      .filter((value) => value != null)
      .map((value) => format(String(value)).replaceAll("\t", " ".repeat(8)));
    const oneLine =
      values.reduce((sum, value) => sum + measure(value), 0) +
      VALUE_GAP * (values.length - 1);
    if (oneLine <= width && !values.some((value) => value.includes("\n"))) return 1;

    return values
      .flatMap((value) => value.split("\n"))
      .reduce((sum, line) => sum + countLines(line), 0);
  };
}
