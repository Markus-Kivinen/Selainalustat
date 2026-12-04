import { GameReader } from "./GameReader";
import { teamsOf } from "./utilities";
import type { GameData } from "./GameData";
import { Overview } from "./Overview";
import { TeamStatsAnalyzer } from "./analyzers/TeamStatsAnalyzer";
import type { TeamStats } from "./analyzers/TeamStatsAnalyzer";
import { HomeAwayAnalyzer } from "./analyzers/HomeAwayAnalyzer";
import { AttendanceAnalyzer } from "./analyzers/AttendanceAnalyzer";
import { RefereeAnalyzer } from "./analyzers/RefereeAnalyzer";
import type { RefereeStats } from "./analyzers/RefereeAnalyzer";
import { SeasonAnalyzer } from "./analyzers/SeasonAnalyzer";
import { TableReport } from "./output/TableReport";
import { SummaryReport } from "./output/SummaryReport";
import { BarChart } from "./output/BarChart";
import type { Metric } from "./output/BarChart";
import { DonutChart } from "./output/DonutChart";
import { LineChart } from "./output/LineChart";

const fromInput = document.getElementById("fromDate") as HTMLInputElement;
const toInput = document.getElementById("toDate") as HTMLInputElement;
const teamSearch = document.getElementById("teamSearch") as HTMLInputElement;
const status = document.getElementById("status") as HTMLElement;

const barChart = new BarChart("barChart");
const lineChart = new LineChart("lineChart", "Yleisömäärät pelipäivittäin");

const overviews: Overview<any>[] = [
  new Overview(new SeasonAnalyzer(), new SummaryReport()),
  new Overview(new TeamStatsAnalyzer(), barChart),
  new Overview(
    new TeamStatsAnalyzer(),
    new TableReport<TeamStats>("teamTable", [
      { header: "Joukkue", value: (d) => d.team },
      { header: "Ottelut", value: (d) => d.games },
      { header: "Voitot", value: (d) => d.wins },
      { header: "Kotivoitot", value: (d) => d.homeWins },
      { header: "Vierasvoitot", value: (d) => d.awayWins },
      { header: "Maalit", value: (d) => `${d.goalsFor}-${d.goalsAgainst}` },
      { header: "Maalit / ottelu", value: (d) => d.avgGoals.toFixed(2) },
    ], true, "Maalit / ottelu"),
  ),
  new Overview(
    new HomeAwayAnalyzer(),
    new DonutChart("donutChart", ["Koti vs vieras", "Ratkaisutapa"]),
  ),
  new Overview(
    new AttendanceAnalyzer(),
    lineChart,
  ),
  new Overview(
    new RefereeAnalyzer(),
    new TableReport<RefereeStats>("refereeTable", [
      { header: "Tuomari", value: (d) => d.referee },
      { header: "Ottelut", value: (d) => d.games },
      { header: "Maalit / ottelu", value: (d) => d.avgGoals.toFixed(2) },
      { header: "Kotivoitto-%", value: (d) => d.homeWinPct.toFixed(1) },
    ], true, "Kotivoitto-%"),
  ),
];

let allGames: GameData[] = [];
let teams: string[] = [];

const selectedTeam = (): string =>
  teams.find((team) => team.toLowerCase() === teamSearch.value.trim().toLowerCase()) ?? "";

const toInputValue = (date: Date): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const filterGames = (): GameData[] => {
  const from = fromInput.valueAsDate;
  const to = toInput.valueAsDate;
  const team = selectedTeam();
  return allGames.filter((game) => {
    const day = Date.UTC(game[0].getFullYear(), game[0].getMonth(), game[0].getDate());
    const teamMatches = !team || game[1] === team || game[2] === team;
    return (!from || day >= from.getTime()) && (!to || day <= to.getTime()) && teamMatches;
  });
};

const update = (): void => {
  const games = filterGames();
  barChart.team = selectedTeam();
  status.textContent = `${games.length} / ${allGames.length} ottelua valittu`;
  for (const overview of overviews) {
    overview.makeAndPrintReport(games);
  }
};

const main = async (): Promise<void> => {
  const gameReader = GameReader.apiData("http://localhost:3000/api/games");
  //const gameReader = GameReader.csvData("liiga25-26.csv");
  try {
    await gameReader.load();
  } catch (error) {
    status.textContent = "Datan haku epäonnistui.";
    console.error(error);
    return;
  }
  allGames = gameReader.games;

  const fillList = (id: string, names: string[]): void => {
    document.getElementById(id)!.innerHTML = names.map((name) => `<li>${name}</li>`).join("");
  };
  teams = teamsOf(allGames);
  fillList("footerTeams", teams);
  document.getElementById("teamList")!.innerHTML = teams
    .map((name) => `<option value="${name}"></option>`)
    .join("");
  fillList("footerReferees", Array.from(new Set(allGames.map((game) => game[6]))).sort());

  const dates = allGames.map((game) => game[0].getTime());
  fromInput.value = toInputValue(new Date(Math.min(...dates)));
  toInput.value = toInputValue(new Date(Math.max(...dates)));

  fromInput.addEventListener("change", update);
  toInput.addEventListener("change", update);
  teamSearch.addEventListener("input", update);
  document.getElementById("footerTeams")!.addEventListener("click", (event) => {
    const item = (event.target as Element).closest("li");
    if (!item) return;
    teamSearch.value = item.textContent ?? "";
    update();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  let currentMetric = "wins";
  const showCharts = (metric: string): void => {
    document.getElementById("barChart")!.style.display = metric === "attendance" ? "none" : "";
    document.getElementById("lineChart")!.style.display = metric === "attendance" ? "" : "none";
    document.getElementById("donutChart")!.style.display = metric === "wins" ? "" : "none";
  };

  document.querySelectorAll<HTMLButtonElement>("#metricButtons button").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.value === currentMetric) return;
      const previous = currentMetric;
      currentMetric = button.value;
      showCharts(currentMetric);
      if (currentMetric === "attendance") {
        lineChart.animateIn();
      } else if (previous === "attendance") {
        barChart.metric = currentMetric as Metric;
        barChart.animateIn();
      } else {
        barChart.setMetric(currentMetric as Metric);
      }
      document
        .querySelectorAll<HTMLButtonElement>("#metricButtons button")
        .forEach((b) => b.classList.toggle("active", b === button));
    });
  });

  const tableButtons = document.querySelectorAll<HTMLButtonElement>("#tableButtons button");
  tableButtons.forEach((button) => {
    button.addEventListener("click", () => {
      tableButtons.forEach((b) => {
        b.classList.toggle("active", b === button);
        document.getElementById(b.value)!.style.display = b === button ? "" : "none";
      });
    });
  });

  update();
  showCharts("wins");
};

main();
