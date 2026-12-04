// K  = Koti, V = Vieras
// J  = jatkoaika
// RL = voittomaalikilpailu
export const RESULTS = ['K', 'V', 'KJ', 'VJ', 'RLK', 'RLV'] as const;
export type Result = (typeof RESULTS)[number];

export const HOME_WIN_RESULTS: readonly Result[] = ['K', 'KJ', 'RLK'];

export interface Team {
    team_id: number;
    name: string;
}

export interface Game {
    game_id: number;
    game_date: string;
    home_team: string;
    away_team: string;
    home_goals: number;
    away_goals: number;
    result: Result;
    referee: string;
    attendance: number;
}

export interface GameInput {
    game_date: string;
    home_team: string;
    away_team: string;
    home_goals: number;
    away_goals: number;
    result: Result;
    referee: string;
    attendance: number;
}

export const validateGameInput = (body: unknown): { game?: GameInput; errors: string[] } => {
    const errors: string[] = [];
    const b = (body ?? {}) as Record<string, unknown>;

    const game_date = String(b.game_date ?? '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(game_date) || Number.isNaN(Date.parse(game_date))) {
        errors.push('game_date must be a date in format yyyy-mm-dd');
    }
    const home_team = String(b.home_team ?? '').trim();
    const away_team = String(b.away_team ?? '').trim();
    if (!home_team) errors.push('home_team is required');
    if (!away_team) errors.push('away_team is required');
    if (home_team && home_team === away_team) errors.push('home_team and away_team must differ');

    const home_goals = Number(b.home_goals);
    const away_goals = Number(b.away_goals);
    const attendance = Number(b.attendance);
    if (!Number.isInteger(home_goals) || home_goals < 0) errors.push('home_goals must be a non-negative integer');
    if (!Number.isInteger(away_goals) || away_goals < 0) errors.push('away_goals must be a non-negative integer');
    if (!Number.isInteger(attendance) || attendance < 0) errors.push('attendance must be a non-negative integer');

    const result = String(b.result ?? '') as Result;
    if (!RESULTS.includes(result)) {
        errors.push(`result must be one of ${RESULTS.join(', ')}`);
    } else if (Number.isInteger(home_goals) && Number.isInteger(away_goals)) {
        const homeWon = home_goals > away_goals;
        if (home_goals === away_goals || homeWon !== HOME_WIN_RESULTS.includes(result)) {
            errors.push(`result ${result} does not match score ${home_goals}-${away_goals}`);
        }
    }

    const referee = String(b.referee ?? '').trim();
    if (!referee) errors.push('referee is required');

    if (errors.length > 0) return { errors };
    return {
        game: { game_date, home_team, away_team, home_goals, away_goals, result, referee, attendance },
        errors,
    };
};
