# Liiga 2025-2026 tilastot: backend

REST-rajapinta, joka on toteutettu Node.js:llä, TypeScriptillä, Expressillä ja SQLitellä (better-sqlite3).
Ensimmäisellä käynnistyksellä luodaan tietokanta `db/liiga.db` ja täytetään se tiedostosta `liiga25-26.csv`.

## Käyttö

```bash
npm install
npm run dev      # kehitys (tsx watch)
npm run build    # käännös kansioon dist/
npm start        # käännetyn version ajo
npm run reset    # tietokannan resetointi
```

Esimerkkipyynnöt kaikille rajapinnoille ovat tiedostossa `test.http` (VS Code REST Client).

## Asetukset

Asetukset luetaan tiedostosta `.env` `dotenv`-paketilla (`import 'dotenv/config'` tiedoston `src/App.ts` alussa). Kaikki ovat valinnaisia, ja ilman tiedostoa käytetään oletusarvoja.

| Muuttuja | Oletus | Kuvaus |
|---|---|---|
| `HOST` | `localhost` | Palvelimen osoite |
| `PORT` | `3000` | Palvelimen portti |
| `CORS_ORIGIN` | `*` | Sallittu origin (`Access-Control-Allow-Origin`) |
| `DB_FILE` | `./db/liiga.db` | SQLite-tietokannan polku |
| `CSV_FILE` | `./liiga25-26.csv` | CSV, josta tietokanta alustetaan |

Esimerkki `.env`:

```
PORT=3000
CORS_ORIGIN=http://127.0.0.1:5500
```

## Rakenne

```
liiga25-26.csv            otteludata tietokannan alustukseen
test.http                 esimerkkipyynnöt
src/
  App.ts                  Express-palvelin ja reitit
  db.ts                   tietokantayhteys, taulut ja CSV:n tuonti
  Game.ts                 tyypit ja syötteen validointi
  routes/
    teams.ts              /api/teams
    games.ts              /api/games
    stats.ts              /api/stats
```

## Tietokanta

- `teams(team_id, name)`
- `games(game_id, game_date, home_team_id, away_team_id, home_goals, away_goals, result, referee, attendance)`
- `games_view`: `games`, jossa joukkueiden id:t on korvattu nimillä

Tuloskoodit: `K`/`V` = koti-/vierasvoitto varsinaisella peliajalla, `KJ`/`VJ` = jatkoajalla, `RLK`/`RLV` = voittomaalikilpailussa.

## Rajapinnat

| Metodi | Polku | Kuvaus |
|---|---|---|
| GET | `/api/teams` | Kaikki joukkueet |
| GET | `/api/teams/:id` | Yksi joukkue |
| GET | `/api/teams/:id/games` | Joukkueen ottelut |
| GET | `/api/games` | Kaikki ottelut, `?team=Tappara` rajaa yhden joukkueen otteluihin |
| GET | `/api/games/:id` | Yksi ottelu |
| POST | `/api/games` | Ottelun lisäys |
| PUT | `/api/games/:id` | Ottelun päivitys |
| DELETE | `/api/games/:id` | Ottelun poisto |
| GET | `/api/stats/standings` | Sarjataulukko SQL-kyselyllä laskettuna |

Suodatus ja tilastot tehdään frontendissä `/api/games`-listasta.
