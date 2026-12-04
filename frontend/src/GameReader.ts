import { dateStringToDate } from "./utilities";
import { Result } from "./Result";
import type { GameData } from "./GameData";
import { ApiReader } from "./ApiReader";
import { CsvReader } from "./CsvReader";

export interface DataReader {
  read(): Promise<void>;
  data: string[][];
}

export class GameReader {
  static apiData(url: string): GameReader {
    return new GameReader(new ApiReader(url));
  }

  static csvData(fileName: string): GameReader {
    return new GameReader(new CsvReader(fileName));
  }

  games: GameData[] = [];
  constructor(public reader: DataReader) {}

  async load(): Promise<void> {
    await this.reader.read();
    this.games = this.reader.data.map((row: string[]): GameData => {
      return [
        dateStringToDate(row[0]),
        row[1],
        row[2],
        parseInt(row[3]),
        parseInt(row[4]),
        row[5] as Result,
        row[6],
        parseInt(row[7]),
      ];
    });
  }
}
