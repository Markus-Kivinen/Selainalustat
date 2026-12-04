import { Router, Request, Response } from 'express';
import { db } from '../db';
import { Team } from '../Game';

const router = Router();

router.get('/', (req: Request, res: Response) => {
    const teams = db.prepare('SELECT * FROM teams ORDER BY name').all() as Team[];
    res.json(teams);
});

router.get('/:id', (req: Request, res: Response) => {
    const team = db.prepare('SELECT * FROM teams WHERE team_id = ?').get(Number(req.params.id)) as Team | undefined;
    if (!team) {
        res.status(404).json({ error: `Team ${req.params.id} not found` });
        return;
    }
    res.json(team);
});

export default router;
