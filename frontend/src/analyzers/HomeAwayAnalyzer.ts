import type { GameData } from "../GameData";
import type { Analyzer } from "../Overview";
import { Result } from "../Result";
import type { ChartDatum } from "../types";

export class HomeAwayAnalyzer implements Analyzer<ChartDatum[][]> {
  runAnalysis(games: GameData[]): ChartDatum[][] {
    const count = (...results: Result[]): number =>
      games.filter((game) => results.includes(game[5])).length;

    const homeWins = count(
      Result.kotivoitto,
      Result.kotivoittoJatkoajalla,
      Result.kotivoittoVoittomaalikilpailussa,
    );
    const awayWins = games.length - homeWins;

    const homeAway: ChartDatum[] = [
      { label: "Kotivoitot", value: homeWins, color: "var(--liiga-blue)" },
      { label: "Vierasvoitot", value: awayWins, color: "var(--light-blue)" },
    ];
    const decidedIn: ChartDatum[] = [
      {
        label: "Peliajalla",
        value: count(Result.kotivoitto, Result.vierasvoitto),
        color: "var(--liiga-blue)",
      },
      {
        label: "Jatkoajalla",
        value: count(Result.kotivoittoJatkoajalla, Result.vierasvoittoJatkoajalla),
        color: "var(--light-blue)",
      },
      {
        label: "Voittomaalikilpailu",
        value: count(
          Result.kotivoittoVoittomaalikilpailussa,
          Result.vierasvoittoVoittomaalikilpailussa,
        ),
        color: "var(--grey)",
      },
    ];
    return [homeAway, decidedIn];
  }
}
