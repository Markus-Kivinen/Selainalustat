# Liiga 2025-2026: (synteettisen) otteludatan analysointi

Selainsovellus, joka hakee Liigan runkosarjan 2025-2026 ottelut tietokannasta REST-rajapinnan kautta, tekee niistä analyyseja ja näyttää tulokset taulukoina ja D3-kaavioina.

## Teknologiat

- TypeScript
- webpack + ts-loader
- D3

## Käynnistys

Backendin pitää olla käynnissä (ks. [`../backend/README.md`](../backend/README.md)).

```
npm install
npm run build      # tai: npm run dev
```

Avaa `index.html` esim VSCoden Live Serverillä.

Ilman backendiä: vaihda `src/index.ts`:ssä kommentoitu rivi `GameReader.csvData("liiga25-26.csv")` käyttöön `apiData`-rivin tilalle ja aja `npm run build`.

## Rakenne

```
index.html, style.css     käyttöliittymä ja tyylit
src/
  index.ts                käynnistys, suodatus ja Overview
  GameReader.ts           DataReader-rajapinta: ApiReader (backend) tai CsvReader (CSV)
  Overview.ts             Analyzer<T> + Output<T>
  analyzers/              analyysit
  output/                 taulukot ja D3-kaaviot
```

`ApiReader` toteuttaa saman `DataReader`-rajapinnan kuin `CsvReader`, joten analyysit ovat samat kummallakin datalähteellä. `read()`/`load()` on muutettu asynkronisiksi.

## Analyysit

| Analyysi | Esitys |
| --- | --- |
| Voitot ja maalit joukkueittain (`TeamStatsAnalyzer`) | pylväskaavio + taulukko |
| Koti- vs. vierasvoitot ja ratkaisutapa (`HomeAwayAnalyzer`) | donitsikaavio |
| Keskimääräinen ja suurin yleisömäärä pelipäivittäin (`AttendanceAnalyzer`) | viivakaavio (keskiarvo) + aluekaavio (suurin) |
| Tuomaritilastot (`RefereeAnalyzer`) | taulukko |
| Kauden avainluvut (`SeasonAnalyzer`) | animoidut luvut |

## Interaktiivisuus

- Päivämäärävälin suodatus, välilehdet ja järjestettävät taulukot.
- Tooltipit pylväissä (myös kosketusnäytöllä).
- Responsiiviset kaaviot ja hampurilaisvalikko.
- Haku joukkueiden nimillä.