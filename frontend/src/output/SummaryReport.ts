import type { Output } from "../Overview";
import type { SeasonSummary } from "../types";
import { animateNumber } from "./chartUtils";

export class SummaryReport implements Output<SeasonSummary> {
  private previous: SeasonSummary = {
    games: 0,
    avgGoals: 0,
    avgAttendance: 0,
    homeWinPct: 0,
  };

  print(report: SeasonSummary): void {
    const p = this.previous;
    animateNumber(document.getElementById("summaryGames"), p.games, report.games, 1500, 0, "");
    animateNumber(document.getElementById("summaryGoals"), p.avgGoals, report.avgGoals, 1500, 2, "");
    animateNumber(document.getElementById("summaryAttendance"), p.avgAttendance, report.avgAttendance, 1500, 0, "");
    animateNumber(document.getElementById("summaryHomeWins"), p.homeWinPct, report.homeWinPct, 1500, 1, " %");
    this.previous = report;
  }
}
