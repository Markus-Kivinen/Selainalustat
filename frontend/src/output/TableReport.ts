import type { Output } from "../Overview";

export interface Column<T> {
  header: string;
  value: (row: T) => string | number;
}

const compareValues = (a: string | number, b: string | number): number => {
  const x = parseFloat(String(a));
  const y = parseFloat(String(b));
  if (!isNaN(x) && !isNaN(y)) return x - y;
  return String(a).localeCompare(String(b), "fi");
};

export class TableReport<T> implements Output<T[]> {
  private report: T[] = [];
  private sortIndex = -1;
  private ascending = true;

  constructor(
    public elementId: string,
    public columns: Column<T>[],
    public sortable: boolean = false,
    defaultSort?: string,
  ) {
    if (defaultSort) {
      this.sortIndex = columns.findIndex((column) => column.header === defaultSort);
      this.ascending = false;
    }
  }

  print(report: T[]): void {
    this.report = report;
    this.render();
  }

  private sortBy(index: number): void {
    if (this.sortIndex === index) {
      this.ascending = !this.ascending;
    } else {
      this.sortIndex = index;
      const first = this.report[0];
      this.ascending = first === undefined || isNaN(parseFloat(String(this.columns[index].value(first))));
    }
    this.render();
  }

  private sortedClass(index: number): string {
    return index === this.sortIndex ? ` class="sorted"` : "";
  }

  private render(): void {
    const element = document.getElementById(this.elementId);
    if (!element) return;

    const sorted =
      this.sortIndex < 0
        ? this.report
        : this.report.slice().sort((a, b) => {
            const column = this.columns[this.sortIndex];
            const result = compareValues(column.value(a), column.value(b));
            return this.ascending ? result : -result;
          });

    const headers = this.columns
      .map((column, i) => {
        const arrow = i === this.sortIndex ? (this.ascending ? " ▲" : " ▼") : "";
        const style = this.sortable ? ` style="cursor: pointer"` : "";
        return `<th${style}${this.sortedClass(i)}>${column.header}${arrow}</th>`;
      })
      .join("");
    const rows = sorted
      .map(
        (row) =>
          `<tr>${this.columns.map((column, i) => `<td${this.sortedClass(i)}>${column.value(row)}</td>`).join("")}</tr>`,
      )
      .join("");

    element.innerHTML = `
      <table>
        <thead><tr>${headers}</tr></thead>
        <tbody>${rows}</tbody>
      </table>
    `;

    if (this.sortable) {
      element.querySelectorAll("th").forEach((th, i) => {
        th.addEventListener("click", () => this.sortBy(i));
      });
    }
  }
}
