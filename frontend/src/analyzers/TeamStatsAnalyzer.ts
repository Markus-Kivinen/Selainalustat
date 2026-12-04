import * as d3 from "d3";
import type { GameData } from "../GameData";
import type { Analyzer } from "../Overview";
import { isHomeWin, teamsOf } from "../utilities";

export interface TeamStats {
  team: string;
  games: number;
  wins: number;
  homeWins: number;
  awayWins: number;
  goalsFor: number;
  goalsAgainst: number;
  avgGoals: number;
}

export class TeamStatsAnalyzer implements Analyzer<TeamStats[]> {
  runAnalysis(games: GameData[]): TeamStats[] {
    return teamsOf(games)
      .map((team): TeamStats => {
        const homeGames = games.filter((game) => game[1] === team);
        const awayGames = games.filter((game) => game[2] === team);
        const homeWins = homeGames.filter((game) => isHomeWin(game)).length;
        const awayWins = awayGames.filter((game) => !isHomeWin(game)).length;
        const goalsFor =
          d3.sum(homeGames, (game) => game[3]) +
          d3.sum(awayGames, (game) => game[4]);
        const goalsAgainst =
          d3.sum(homeGames, (game) => game[4]) +
          d3.sum(awayGames, (game) => game[3]);
        const played = homeGames.length + awayGames.length;
        return {
          team,
          games: played,
          wins: homeWins + awayWins,
          homeWins,
          awayWins,
          goalsFor,
          goalsAgainst,
          avgGoals: played > 0 ? goalsFor / played : 0,
        };
      })
      .sort((a, b) => d3.descending(a.wins, b.wins));
  }
}
