import * as d3 from "d3";
import type { GameData } from "../GameData";
import type { Analyzer } from "../Overview";
import { isHomeWin } from "../utilities";

export interface RefereeStats {
  referee: string;
  games: number;
  avgGoals: number;
  homeWinPct: number;
}

export class RefereeAnalyzer implements Analyzer<RefereeStats[]> {
  runAnalysis(games: GameData[]): RefereeStats[] {
    const byReferee = d3.rollup(
      games,
      (v): Omit<RefereeStats, "referee"> => ({
        games: v.length,
        avgGoals: d3.mean(v, (game) => game[3] + game[4]) ?? 0,
        homeWinPct: (v.filter((game) => isHomeWin(game)).length / v.length) * 100,
      }),
      (game) => game[6],
    );
    return Array.from(byReferee, ([referee, values]) => ({
      referee,
      ...values,
    })).sort((a, b) => d3.descending(a.games, b.games));
  }
}
