export interface ChartDatum {
  label: string;
  value: number;
  color?: string;
}

export interface TimeDatum {
  date: Date;
  value: number;
}

export interface AttendanceReport {
  average: TimeDatum[];
  highest: TimeDatum[];
}

export interface SeasonSummary {
  games: number;
  avgGoals: number;
  avgAttendance: number;
  homeWinPct: number;
}
