import * as d3 from "d3";
import type { DataReader } from "./GameReader";

export class CsvReader implements DataReader {
  data: string[][] = [];

  constructor(public filename: string) {}

  async read(): Promise<void> {
    const text = await d3.text(this.filename);
    this.data = text
      .split(/\r?\n/)
      .slice(1)
      .filter((row: string): boolean => row !== "")
      .map((row: string): string[] => {
        return row.split(",");
      });
  }
}
