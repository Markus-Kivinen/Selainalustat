import { Router, Request, Response } from 'express';
import { db } from '../db';
import { Game, Team, validateGameInput } from '../Game';

const router = Router();

router.get('/', (req: Request, res: Response) => {
    const team = req.query.team;
    const games = typeof team === 'string'
        ? db.prepare('SELECT * FROM games_view WHERE home_team = ? OR away_team = ? ORDER BY game_date, game_id').all(team, team) as Game[]
        : db.prepare('SELECT * FROM games_view ORDER BY game_date, game_id').all() as Game[];
    res.json(games);
});

router.get('/:id', (req: Request, res: Response) => {
    const game = db.prepare('SELECT * FROM games_view WHERE game_id = ?').get(Number(req.params.id)) as Game | undefined;
    if (!game) {
        res.status(404).json({ error: `Game ${req.params.id} not found` });
        return;
    }
    res.json(game);
});

const parseGameBody = (req: Request, res: Response) => {
    const { game, errors } = validateGameInput(req.body);
    if (!game) {
        res.status(400).json({ errors });
        return null;
    }
    const findTeam = db.prepare('SELECT * FROM teams WHERE name = ?');
    const home = findTeam.get(game.home_team) as Team | undefined;
    const away = findTeam.get(game.away_team) as Team | undefined;
    if (!home || !away) {
        res.status(400).json({ errors: [`Unknown team: ${!home ? game.home_team : game.away_team}`] });
        return null;
    }
    return [game.game_date, home.team_id, away.team_id, game.home_goals, game.away_goals, game.result, game.referee, game.attendance];
};

router.post('/', (req: Request, res: Response) => {
    const values = parseGameBody(req, res);
    if (!values) return;
    const info = db.prepare(`
        INSERT INTO games (game_date, home_team_id, away_team_id, home_goals, away_goals, result, referee, attendance)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(...values);
    const created = db.prepare('SELECT * FROM games_view WHERE game_id = ?').get(info.lastInsertRowid) as Game;
    console.log(`Inserted game ${created.game_id}`);
    res.status(201).json(created);
});

router.put('/:id', (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const values = parseGameBody(req, res);
    if (!values) return;
    const info = db.prepare(`
        UPDATE games
        SET game_date = ?, home_team_id = ?, away_team_id = ?, home_goals = ?, away_goals = ?,
            result = ?, referee = ?, attendance = ?
        WHERE game_id = ?
    `).run(...values, id);
    if (info.changes === 0) {
        res.status(404).json({ error: `Game ${id} not found` });
        return;
    }
    console.log(`Updated game ${id}`);
    res.json(db.prepare('SELECT * FROM games_view WHERE game_id = ?').get(id));
});

router.delete('/:id', (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const info = db.prepare('DELETE FROM games WHERE game_id = ?').run(id);
    if (info.changes === 0) {
        res.status(404).json({ error: `Game ${id} not found` });
        return;
    }
    console.log(`Deleted game ${id}`);
    res.json({ deleted: info.changes });
});

export default router;
