import type { GameData } from "./GameData";

export interface Analyzer<T> {
  runAnalysis(games: GameData[]): T;
}

export interface Output<T> {
  print(report: T): void;
}

export class Overview<T> {
  constructor(
    public analyzer: Analyzer<T>,
    public output: Output<T>,
  ) {}

  makeAndPrintReport(games: GameData[]): void {
    const report = this.analyzer.runAnalysis(games);
    this.output.print(report);
  }
}
