import express, { Express, NextFunction, Request, Response } from 'express';
import { SqliteError } from 'better-sqlite3';
import { db, initDb } from './db';
import teamsRouter from './routes/teams';
import gamesRouter from './routes/games';
import statsRouter from './routes/stats';
import dotenv from 'dotenv';
dotenv.config();

initDb(process.argv.includes('--reset'));

const app: Express = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeader('Access-Control-Allow-Origin', process.env.CORS_ORIGIN || '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') {
        res.sendStatus(204);
        return;
    }
    next();
});

app.get('/', (req: Request, res: Response) => {
    res.send('Liiga 2025-2026 statistics API. Try GET /api/games or GET /api/stats/standings');
});

app.use('/api/teams', teamsRouter);
app.use('/api/games', gamesRouter);
app.use('/api/stats', statsRouter);

app.use((req: Request, res: Response) => {
    res.status(404).json({ error: `No route ${req.method} ${req.path}` });
});

app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SqliteError) {
        console.error(`SQLite error (${err.code}): ${err.message}`);
        res.status(400).json({ error: err.code, message: err.message });
        return;
    }
    const status = (err as Error & { status?: number }).status;
    if (status && status < 500) {
        res.status(status).json({ error: err.message });
        return;
    }
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
});

const host = process.env.HOST || 'localhost';
const port = Number(process.env.PORT) || 3000;
const server = app.listen(port, host, () => {
    console.log(`Server is running on http://${host}:${port}`);
});

process.on('SIGINT', () => {
    server.close();
    db.close();
    process.exit(0);
});
