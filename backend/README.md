# Liiga 2025-2026 tilasto-API

REST-rajapinta, joka on toteutettu Node.js:llä, TypeScriptillä, Expressillä ja SQLitellä (better-sqlite3).
Ensimmäisellä käynnistyksellä luodaan tietokanta `db/liiga.db` ja täytetään se tiedostosta `liiga25-26.csv`.

## Käyttö

```bash
npm install
npm run dev      # kehitys (tsx watch)
npm run build    # käännös kansioon dist/
npm start        # käännetyn version ajo
npm run reset    # tietokannana resetointi
```

Asetukset ovat tiedostossa `.env`, joka ladataan `dotenv`-paketilla (`import 'dotenv/config'` tiedoston `src/App.ts` alussa). Ilman tiedostoa käytetään koodin oletusarvoja.
Esimerkkipyynnöt kaikille rajapinnoille ovat tiedostossa `test.http` (VS Code REST Client).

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
| GET | `/api/games` | Kaikki ottelut |
| GET | `/api/games/:id` | Yksi ottelu |
| POST | `/api/games` | Ottelun lisäys |
| PUT | `/api/games/:id` | Ottelun päivitys |
| DELETE | `/api/games/:id` | Ottelun poisto |

Suodatus ja tilastot tehdään frontendissä `/api/games`-listasta.
