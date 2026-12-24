// The page doesn't know where the API is: it comes from the address, ?api=http://...
const API_URL = new URLSearchParams(location.search).get("api");
const SERBIA_CENTER = [44.0165, 21.0059];

const status = document.querySelector("#status");

// The map of Serbia, with OpenStreetMap tiles. The markers go into one group, so they are easy to clear.
const map = L.map("map").setView(SERBIA_CENTER, 7);
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "&copy; OpenStreetMap contributors",
}).addTo(map);
const markers = L.layerGroup().addTo(map);

// TODO: the popup for one charger: naziv, adresa, grad i poštanski broj, broj priključaka, verifikovan, ID.
//       Write "N/A" when a value is missing. Use textContent, not innerHTML: the text comes from OCM.
// const popupFor = (charger) => { ... };

const orNa = (value) => (value === undefined || value === null || value === "" ? "N/A" : String(value));

const chargersWord = (n) => (n % 10 === 1 && n % 100 !== 11 ? "punjac" : "punjaca");

const popupFor = (charger) => {
  const box = document.createElement("div");

  const title = document.createElement("strong");
  title.textContent = orNa(charger.title);
  box.append(title);

  const townAndPostcode = [charger.townRaw, charger.postcode]
    .map((part) => (part ?? "").toString().trim())
    .filter((part) => part !== "")
    .join(", ");

  const verified = charger.isRecentlyVerified === undefined ? undefined : charger.isRecentlyVerified ? "Da" : "Ne";

  const rows = [
    ["Adresa", charger.addressLine1],
    ["Grad", townAndPostcode],
    ["Broj prikljucaka", charger.numberOfPoints],
    ["Verifikovan", verified],
    ["ID", charger.chargerId],
  ];
  for (const [label, value] of rows) {
    const line = document.createElement("div");
    line.textContent = `${label}: ${orNa(value)}`;
    box.append(line);
  }
  return box;
};

const showChargers = (data) => {
  markers.clearLayers();

  const points = [];
  for (const charger of data.chargers) {
    if (charger.latitude == null || charger.longitude == null) continue;
    const point = [charger.latitude, charger.longitude];
    L.marker(point).bindPopup(popupFor(charger)).addTo(markers);
    points.push(point);
  }

  if (points.length > 0) {
    map.fitBounds(points, { padding: [30, 30], maxZoom: 15 });
  }
  status.textContent = `Prikazano ${points.length} ${chargersWord(points.length)}`;
};

// TODO: one marker per charger, L.marker([latitude, longitude]).bindPopup(...).addTo(markers),
//       zoom the map to them (map.fitBounds) and write "Prikazano N punjača" into status.
// const showChargers = (data) => { ... };

const loadChargers = async (town) => {
  // TODO: GET `${API_URL}/chargers?town=...` with fetch, then showChargers(...) with the answer
  if (!API_URL) {
    status.textContent = "Dodaj ?api=<URL iz npm run url> na kraj adrese stranice.";
    return;
  }
  status.textContent = "Ucitavam...";

  const response = await fetch(`${API_URL}/chargers?town=${encodeURIComponent(town)}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error ?? `HTTP ${response.status}`);
  }
  showChargers(data);
};

document.querySelector("#search").addEventListener("submit", (event) => {
  event.preventDefault();
  loadChargers(document.querySelector("#town").value).catch((error) => {
    console.error(error);
    status.textContent = `Greška: ${error.message}. Detalji su u konzoli browsera.`;
  });
});

if (!API_URL) {
  status.textContent = "Dodaj ?api=<URL iz npm run url> na kraj adrese stranice.";
}