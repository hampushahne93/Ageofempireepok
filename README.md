# Epoker

Från klubba till drönare. Ett strategispel i 3D där du bygger en by, odlar, föder upp djur och tar ditt folk genom sju tidsåldrar, från stenåldern till framtiden. Du vinner genom att slå fienden eller skicka upp en raket.

Spelet körs direkt i webbläsaren, på mobil och dator.

## Lägga ut på Render

Skapa en **Web Service** från det här repot.

- *Build Command:* `npm install`
- *Start Command:* `npm start`

## Filerna

- `index.html`: sidan och panelerna
- `js/sim.js`: spelets regler, priser och värden
- `js/ai.js`: datormotståndaren
- `js/models.js`, `js/houses.js`, `js/vehicles.js`: gubbar, djur, träd, hus och fordon
- `js/core.js`, `js/view.js`: material, ljus och allt som ritas
- `js/ui.js`, `js/main.js`: styrning, start och sparning
- `js/sound.js`, `js/ljud.js`: ljudet och de inspelade ljuden (fri licens, CC0)
- `server.js`: servern som skickar ut spelet, och som onlineläget byggs på senare
