import { Result } from "./Result";
import type { GameData } from "./GameData";

export const dateStringToDate = (dateString: string): Date => {
  const dayMonthYear = dateString.split("/").map((value: string): number => {
    return parseInt(value);
  });
  return new Date(dayMonthYear[2], dayMonthYear[1] - 1, dayMonthYear[0]);
};

export const isHomeWin = (game: GameData): boolean =>
  game[5] === Result.kotivoitto ||
  game[5] === Result.kotivoittoJatkoajalla ||
  game[5] === Result.kotivoittoVoittomaalikilpailussa;

export const teamsOf = (games: GameData[]): string[] =>
  Array.from(new Set(games.flatMap((game) => [game[1], game[2]]))).sort();
