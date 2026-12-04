# Liiga 2025-2026: (synteettisen) otteludatan analysointi

Liigan runkosarjan 2025-2026 otteludatan analysointisovellus. Projekti koostuu
kahdesta osasta:

| Kansio | Sisältö | Teknologiat |
| --- | --- | --- |
| [`backend/`](backend/README.md) | REST API, joka tarjoaa ottelut SQLite-tietokannasta | Node.js, TypeScript, Express, SQLite (`better-sqlite3`) |
| [`frontend/`](frontend/README.md) | Selainsovellus, joka hakee ottelut API:sta ja näyttää analyysit taulukoina ja D3-kaavioina | TypeScript, webpack, D3 |

Tarkemmat kuvaukset (tietokanta, rajapinta, rakenne, analyysit ja
interaktiivisuus) ovat osien omissa README-tiedostoissa.

## Käynnistys

1. **Backend** (kansiossa `backend`):

   ```
   npm install
   npm run dev
   ```

   API vastaa osoitteessa `http://localhost:3000`.

2. **Frontend** (kansiossa `frontend`):

   ```
   npm install
   npm run build      # tai: npm run dev
   ```

   Avaa `frontend/index.html` selaimessa.

Frontendin voi ajaa myös ilman backendiä lukemalla datan CSV-tiedostosta, ks.
[`frontend/README.md`](frontend/README.md).

## Kuvakaappaukset
![alt text](Demo-0.png)
![alt text](Demo-1.png)
![alt text](Demo-2.png)
