import { Router, Request, Response } from 'express';
import { db } from '../db';

const router = Router();

router.get('/standings', (req: Request, res: Response) => {
    const standings = db.prepare(`
        WITH team_games AS (
            SELECT home_team_id AS team_id, home_goals AS goals_for, away_goals AS goals_against,
                   result = 'K' AS win, result IN ('KJ', 'RLK') AS ot_win,
                   result IN ('VJ', 'RLV') AS ot_loss, result = 'V' AS loss
            FROM games
            UNION ALL
            SELECT away_team_id, away_goals, home_goals,
                   result = 'V', result IN ('VJ', 'RLV'),
                   result IN ('KJ', 'RLK'), result = 'K'
            FROM games
        )
        SELECT t.team_id, t.name,
               COUNT(*) AS games,
               SUM(win) AS wins,
               SUM(ot_win) AS ot_wins,
               SUM(ot_loss) AS ot_losses,
               SUM(loss) AS losses,
               SUM(goals_for) AS goals_for,
               SUM(goals_against) AS goals_against,
               SUM(goals_for) - SUM(goals_against) AS goal_difference,
               3 * SUM(win) + 2 * SUM(ot_win) + SUM(ot_loss) AS points
        FROM team_games tg
        JOIN teams t ON t.team_id = tg.team_id
        GROUP BY t.team_id
        ORDER BY points DESC, goal_difference DESC, goals_for DESC
    `).all();
    res.json(standings);
});

export default router;
