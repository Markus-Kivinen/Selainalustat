import * as d3 from "d3";
import type { DataReader } from "./GameReader";

interface ApiGame {
  game_id: number;
  game_date: string;
  home_team: string;
  away_team: string;
  home_goals: number;
  away_goals: number;
  result: string;
  referee: string;
  attendance: number;
}

export class ApiReader implements DataReader {
  data: string[][] = [];

  constructor(public url: string) {}

  async read(): Promise<void> {
    const games = await d3.json<ApiGame[]>(this.url);
    if (!games) {
      throw new Error(`No data from ${this.url}`);
    }
    this.data = games.map((game: ApiGame): string[] => {
      const [year, month, day] = game.game_date.split("-");
      return [
        `${day}/${month}/${year}`,
        game.home_team,
        game.away_team,
        String(game.home_goals),
        String(game.away_goals),
        game.result,
        game.referee,
        String(game.attendance),
      ];
    });
  }
}
