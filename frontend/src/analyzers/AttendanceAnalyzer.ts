import * as d3 from "d3";
import type { GameData } from "../GameData";
import type { Analyzer } from "../Overview";
import type { AttendanceReport, TimeDatum } from "../types";

export class AttendanceAnalyzer implements Analyzer<AttendanceReport> {
  runAnalysis(games: GameData[]): AttendanceReport {
    const byDay = d3.rollup(
      games,
      (v) => ({
        average: d3.mean(v, (game) => game[7]) ?? 0,
        highest: d3.max(v, (game) => game[7]) ?? 0,
      }),
      (game) => +d3.timeDay.floor(game[0]),
    );
    const days = Array.from(byDay, ([dayMs, values]) => ({
      date: new Date(dayMs),
      ...values,
    })).sort((a, b) => d3.ascending(a.date, b.date));
    const series = (key: "average" | "highest"): TimeDatum[] =>
      days.map((day) => ({ date: day.date, value: day[key] }));
    return { average: series("average"), highest: series("highest") };
  }
}
