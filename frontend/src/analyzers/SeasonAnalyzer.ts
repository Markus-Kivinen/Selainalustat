import * as d3 from "d3";
import type { GameData } from "../GameData";
import type { Analyzer } from "../Overview";
import type { SeasonSummary } from "../types";
import { isHomeWin } from "../utilities";

export class SeasonAnalyzer implements Analyzer<SeasonSummary> {
  runAnalysis(games: GameData[]): SeasonSummary {
    return {
      games: games.length,
      avgGoals: d3.mean(games, (game) => game[3] + game[4]) ?? 0,
      avgAttendance: d3.mean(games, (game) => game[7]) ?? 0,
      homeWinPct:
        games.length > 0
          ? (games.filter((game) => isHomeWin(game)).length / games.length) * 100
          : 0,
    };
  }
}
