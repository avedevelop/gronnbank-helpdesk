# Grønnbank Brukerstøtte

Her kan du se alle sakene, legge til en ny sak og endre tittelen på en sak som allerede finnes. Når du begynner å jobbe med en sak, trykker du på "Start behandling". Når du er ferdig, trykker du på "Avslutt sak".

## Slik starter du appen lokalt

1. Åpne prosjektmappen i terminalen med `cd` og kjør `npm install`
2. Kjør `node server.js` for å starte serveren
3. Åpne en ny terminal i samme mappe og kjør `npm run dev`
4. Åpne `http://localhost:5173` i nettleseren

Hvis sakslisten ikke vises, sjekk at `node server.js` fortsatt kjører.

## Slik sjekker du at det virker

Opprett en testsak, endre tittelen, start behandlingen og avslutt saken. Last inn siden på nytt. Sjekk at den nye tittelen og statusen "Avsluttet" fortsatt vises. Sakene lagres i sqlite filen `tickets.db`.