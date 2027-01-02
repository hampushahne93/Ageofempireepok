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

## Snabbkommandon

Tryck F1 i spelet för hela listan. Varje kort visar sin tangent när man spelar med mus och tangentbord. Några av dem: H byhallen, Q bybo, punkt nästa lediga bybo, Ctrl och en siffra sparar en grupp och siffran väljer den. I listan går det att klicka på en tangent och byta den, och det finns ett färdigt läge som ligger nära Age of Empires. Valet sparas i webbläsaren. Tangenterna står i `js/keys.js`.

## Familjer

I byhallen går det att skapa kvinnor, högst en per man. De kostar 68 mat. Varje par får ett barn var tredje minut så länge det finns plats i husen, och barnet blir en arbetande bybo efter två minuter.

## Spela med vänner

Tryck på Spela med vänner, skapa ett rum och skicka länken. Det kan vara två till fyra lag och upp till åtta spelare. Flera kan dela på ett lag, och ett lag utan spelare styrs av datorn. Sista laget som står kvar vinner.

- `online.js`: rummen på servern. Den håller takten och skickar ordrarna vidare
- `js/online.js`: lobby och anslutning i spelet
- `js/order.js`: alla order, och kontrollen att ingen styr någon annans folk
- `js/mat.js`: matematik som blir exakt likadan i alla webbläsare

## Kartor

Sex kartor med olika årstider: Gröna dalen, Körsbärsån, Oasen, Höstskogen, Frusna sjön och Norrskenet. Alla finns i normal, mellan och stor.

- `js/maps.js`: namn, ljus och färger. Landskapen formas i `js/sim.js`
- `js/post.js`: ambient occlusion, speglingar i vatten och is, samt snö, löv och blomblad i luften
