import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { Result, Team } from './Game';

const DB_FILE = process.env.DB_FILE || './db/liiga.db';
const CSV_FILE = process.env.CSV_FILE || './liiga25-26.csv';

fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
export const db = new Database(DB_FILE);
db.pragma('foreign_keys = ON');

export const createTables = (dropFirst: boolean = false): void => {
    if (dropFirst) {
        db.exec(`
            DROP VIEW IF EXISTS games_view;
            DROP TABLE IF EXISTS games;
            DROP TABLE IF EXISTS teams;
        `);
    }
    db.exec(`
        CREATE TABLE IF NOT EXISTS teams (
            team_id INTEGER PRIMARY KEY,
            name TEXT NOT NULL UNIQUE
        );
        CREATE TABLE IF NOT EXISTS games (
            game_id INTEGER PRIMARY KEY,
            game_date TEXT NOT NULL,
            home_team_id INTEGER NOT NULL REFERENCES teams(team_id),
            away_team_id INTEGER NOT NULL REFERENCES teams(team_id),
            home_goals INTEGER NOT NULL,
            away_goals INTEGER NOT NULL,
            result TEXT NOT NULL,
            referee TEXT NOT NULL,
            attendance INTEGER NOT NULL
        );

        CREATE VIEW IF NOT EXISTS games_view AS
            SELECT g.game_id, g.game_date,
                   h.name AS home_team, a.name AS away_team,
                   g.home_goals, g.away_goals, g.result, g.referee, g.attendance
            FROM games g
            JOIN teams h ON h.team_id = g.home_team_id
            JOIN teams a ON a.team_id = g.away_team_id;
    `);
};

const toIsoDate = (fiDate: string): string => {
    const [d, m, y] = fiDate.split('/');
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
};

export const importCsv = db.transaction((csvFile: string): number => {
    const lines = fs.readFileSync(csvFile, 'utf8').split(/\r?\n/).filter(l => l.trim() !== '');
    lines.shift();

    const insertTeam = db.prepare('INSERT OR IGNORE INTO teams (name) VALUES (?)');
    const findTeam = db.prepare('SELECT * FROM teams WHERE name = ?');
    const insertGame = db.prepare(`
        INSERT INTO games (game_date, home_team_id, away_team_id, home_goals, away_goals, result, referee, attendance)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const line of lines) {
        const [date, home, away, homeGoals, awayGoals, result, referee, attendance] = line.split(',').map(s => s.trim());
        insertTeam.run(home);
        insertTeam.run(away);
        insertGame.run(
            toIsoDate(date),
            (findTeam.get(home) as Team).team_id,
            (findTeam.get(away) as Team).team_id,
            Number(homeGoals),
            Number(awayGoals),
            result as Result,
            referee,
            Number(attendance)
        );
    }
    return lines.length;
});

export const initDb = (reset: boolean = false): void => {
    createTables(reset);
    const { count } = db.prepare('SELECT COUNT(*) AS count FROM games').get() as { count: number };
    if (count === 0) {
        const imported = importCsv(CSV_FILE);
        console.log(`Imported ${imported} games from ${CSV_FILE}`);
    } else {
        console.log(`Database ${DB_FILE} contains ${count} games`);
    }
};
