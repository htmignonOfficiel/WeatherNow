/* ==========================================
   WEATHER NOW
   Développé par Atahora Bango Mignon
   Météo : Open-Meteo
   Géographie : Open-Meteo + OpenStreetMap
   Informations pays : Wikidata
   Population / superficie : OpenStreetMap + Wikidata
   Photos : Wikimedia Commons
   Carte : Leaflet + Esri
   Radar : RainViewer
   Prévisions horaires : Open-Meteo
   Couverture : MONDIALE
========================================== */

// ==========================================
// 1. ÉLÉMENTS HTML
// ==========================================

const searchForm = document.querySelector(".search-form");
const searchInput = document.querySelector(".search-input");
const searchButton = searchForm?.querySelector('button[type="submit"]');

const cityName = document.getElementById("city-name");
const temperature = document.getElementById("temperature");
const weatherIcon = document.getElementById("weather-icon");
const weatherDescription = document.getElementById("weather-description");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const forecastContainer = document.getElementById("forecast-container");
const statusMessage = document.getElementById("status-message");
const humidityCopy = document.getElementById("humidity-copy");
const windCopy = document.getElementById("wind-copy");
const locationButton = document.getElementById("location-button");
const temperatureUnitButton = document.getElementById("temperature-unit-toggle");

const hourlyForecastContainer =
    document.getElementById("hourly-forecast-container");
const hourlyForecastStatus =
    document.getElementById("hourly-forecast-status");

// Fiche géographique
const geoPhoto = document.getElementById("geo-photo");
const geoPhotoPlaceholder =
    document.getElementById("geo-photo-placeholder");
const geoLocalityName =
    document.getElementById("geo-locality-name");
const geoAdministrative =
    document.getElementById("geo-administrative");
const geoCountryFlag =
    document.getElementById("geo-country-flag");
const geoCountryName =
    document.getElementById("geo-country-name");
const geoLoading = document.getElementById("geo-loading");
const geoPopulation = document.getElementById("geo-population");
const geoArea = document.getElementById("geo-area");
const geoCurrency = document.getElementById("geo-currency");
const geoLanguages = document.getElementById("geo-languages");
const geoContinent = document.getElementById("geo-continent");
const geoTimezone = document.getElementById("geo-timezone");
const geoLatitude = document.getElementById("geo-latitude");
const geoLongitude = document.getElementById("geo-longitude");
const geoSource = document.getElementById("geo-source");

// Sélecteur de localités
const locationPicker = document.createElement("div");
locationPicker.id = "location-picker";

if (statusMessage) {
    statusMessage.insertAdjacentElement("afterend", locationPicker);
}

// Carte
let weatherMap = null;
let selectedMarker = null;
let radarLayer = null;
let mapLayerControl = null;
let radarControlButton = null;
let radarLegendStatus = null;
let radarAvailable = false;

// Protection des requêtes
let weatherRequestId = 0;
let searchRequestId = 0;
let mapClickRequestId = 0;
let geographyRequestId = 0;

// ==========================================
// 1.1. UNITÉS ET RENDU DES TEMPÉRATURES
// ==========================================

// Les données météo sont toujours conservées en Celsius.
let temperatureUnit = "C";
let latestWeatherData = null;

// Jeu de données pédagogique demandé dans l'exercice SkillMe.
const sampleWeather = {
    current: {
        city: "Kinshasa",
        temperature_2m: 28,
        weather_code: 0,
        is_day: 1,
        relative_humidity_2m: 65,
        wind_speed_10m: 12,
        condition: "sunny"
    },
    daily: [
        { date: "2026-12-04", weather_code: 0, temperature_2m_max: 31, temperature_2m_min: 23, condition: "sunny" },
        { date: "2026-12-05", weather_code: 3, temperature_2m_max: 29, temperature_2m_min: 22, condition: "cloudy" },
        { date: "2026-12-06", weather_code: 61, temperature_2m_max: 27, temperature_2m_min: 21, condition: "rain" },
        { date: "2026-12-07", weather_code: 0, temperature_2m_max: 32, temperature_2m_min: 24, condition: "sunny" },
        { date: "2026-12-08", weather_code: 2, temperature_2m_max: 28, temperature_2m_min: 22, condition: "cloudy" },
        { date: "2026-12-09", weather_code: 63, temperature_2m_max: 26, temperature_2m_min: 20, condition: "rain" },
        { date: "2026-12-10", weather_code: 1, temperature_2m_max: 30, temperature_2m_min: 23, condition: "sunny" }
    ]
};

// Retourne l'emoji correspondant à une condition météo.
function getWeatherEmoji(condition) {
    const value = String(condition ?? "").toLowerCase();

    if (["sunny", "sun", "clear", "ensoleillé", "ensoleille"].includes(value)) {
        return "☀️";
    }

    if (["cloudy", "cloud", "overcast", "nuageux", "couvert"].includes(value)) {
        return "☁️";
    }

    if (["rain", "rainy", "pluie", "rain showers"].includes(value)) {
        return "🌧️";
    }

    if (["snow", "snowy", "neige"].includes(value)) {
        return "❄️";
    }

    if (["storm", "thunderstorm", "orage"].includes(value)) {
        return "⛈️";
    }

    if (["fog", "mist", "brouillard"].includes(value)) {
        return "🌫️";
    }

    return "🌡️";
}

// Conversion Celsius vers Fahrenheit, avec arrondi à l'affichage.
function convertTemperature(celsius) {
    const value = Number(celsius);

    if (!Number.isFinite(value)) return null;

    return temperatureUnit === "F"
        ? Math.round((value * 9 / 5) + 32)
        : Math.round(value);
}

function formatTemperature(celsius) {
    const value = convertTemperature(celsius);

    return value === null
        ? `--°${temperatureUnit}`
        : `${value}°${temperatureUnit}`;
}

// Affiche les conditions météorologiques actuelles.
function renderCurrent(data) {
    if (!data) return;

    if (temperature) {
        temperature.textContent = formatTemperature(data.temperature_2m);
    }

    const currentWeather =
        data.weather_code !== undefined && data.weather_code !== null
            ? getWeatherInfo(data.weather_code, data.is_day)
            : [String(data.condition || "Conditions inconnues"), getWeatherEmoji(data.condition)];

    if (weatherDescription) {
        weatherDescription.textContent = currentWeather[0];
    }

    if (weatherIcon) {
        weatherIcon.textContent = currentWeather[1];
    }

    const humidityValue = data.relative_humidity_2m ?? "--";

    if (humidity) {
        humidity.textContent = `💧 Humidité : ${humidityValue} %`;
    }

    if (humidityCopy) {
        humidityCopy.textContent = `${humidityValue} %`;
    }

    const windValue = data.wind_speed_10m ?? "--";

    if (wind) {
        wind.textContent = `💨 Vent : ${windValue} km/h`;
    }

    if (windCopy) {
        windCopy.textContent = `${windValue} km/h`;
    }
}

// Crée les cartes des prévisions à partir d'un tableau de journées.
function renderForecast(days) {
    if (!forecastContainer) return;

    forecastContainer.replaceChildren();

    if (!Array.isArray(days) || days.length === 0) {
        forecastContainer.textContent = "Les prévisions ne sont pas disponibles.";
        return;
    }

    days.forEach(dayData => {
        const day = new Date(`${dayData.date}T12:00:00`);
        const dayName = day.toLocaleDateString("fr-FR", { weekday: "long" });
        const weather =
            dayData.weather_code !== undefined && dayData.weather_code !== null
                ? getWeatherInfo(dayData.weather_code)
                : [String(dayData.condition || "Conditions inconnues"), getWeatherEmoji(dayData.condition)];

        const card = document.createElement("div");
        card.className = "forecast-card";

        const title = document.createElement("h3");
        title.textContent =
            dayName.charAt(0).toUpperCase() + dayName.slice(1);

        const icon = document.createElement("div");
        icon.className = "forecast-icon";
        icon.textContent = weather[1];

        const max = document.createElement("p");
        max.textContent = formatTemperature(dayData.temperature_2m_max);

        const min = document.createElement("span");
        min.textContent = formatTemperature(dayData.temperature_2m_min);

        card.append(title, icon, max, min);
        forecastContainer.appendChild(card);
    });
}

// Rafraîchit toutes les températures visibles quand l'unité change.
function refreshTemperatureDisplays() {
    if (latestWeatherData) {
        renderCurrent(latestWeatherData.current);

        const daily = latestWeatherData.daily;
        if (daily?.time) {
            renderForecast(daily.time.map((date, index) => ({
                date,
                weather_code: daily.weather_code?.[index],
                temperature_2m_max: daily.temperature_2m_max?.[index],
                temperature_2m_min: daily.temperature_2m_min?.[index]
            })));
        }

        renderHourlyForecast(latestWeatherData.hourly, latestWeatherData.current);
    }

    window.dispatchEvent(new CustomEvent("weathernow:temperature-unit-change", {
        detail: { unit: temperatureUnit }
    }));

    if (temperatureUnitButton) {
        temperatureUnitButton.textContent =
            temperatureUnit === "C" ? "Afficher °F" : "Afficher °C";
        temperatureUnitButton.setAttribute(
            "aria-label",
            temperatureUnit === "C"
                ? "Afficher les températures en Fahrenheit"
                : "Afficher les températures en Celsius"
        );
    }
}

// Cache
const reverseGeocodeCache = new Map();
const osmDetailsCache = new Map();
const countryInformationCache = new Map();
const localityStatisticsCache = new Map();

let lastNominatimRequest = 0;

// ==========================================
// 2. MESSAGES
// ==========================================

function showStatus(message) {
    if (statusMessage) statusMessage.textContent = message;
}

function showRadarMessage(message) {
    let radarInfo = document.getElementById("radar-status");

    if (!radarInfo) {
        radarInfo = document.createElement("div");
        radarInfo.id = "radar-status";
        radarInfo.style.cssText = `
            margin-top:10px;padding:9px 12px;border-radius:10px;
            background:rgba(15,23,55,.85);color:white;
            font-size:12px;line-height:1.5;
        `;
        document.querySelector(".map-section")?.appendChild(radarInfo);
    }

    radarInfo.textContent = message;

    if (radarLegendStatus) {
        radarLegendStatus.textContent = message;
    }
}

// ==========================================
// 3. OUTILS GÉOGRAPHIQUES
// ==========================================

function normalizeText(value) {
    return String(value || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "")
        .trim();
}

function distanceBetweenPlaces(a, b) {
    const radians = value => value * Math.PI / 180;
    const earthRadius = 6371;

    const lat1 = radians(a.latitude);
    const lat2 = radians(b.latitude);
    const deltaLat = radians(b.latitude - a.latitude);
    const deltaLon = radians(b.longitude - a.longitude);

    const value =
        Math.sin(deltaLat / 2) ** 2 +
        Math.cos(lat1) * Math.cos(lat2) *
        Math.sin(deltaLon / 2) ** 2;

    return 2 * earthRadius *
        Math.atan2(Math.sqrt(value), Math.sqrt(1 - value));
}

function getPlaceDetails(place) {
    return [
        place.admin3,
        place.admin2,
        place.admin1,
        place.country
    ].filter(Boolean);
}

function getPlaceLabel(place) {
    const details = getPlaceDetails(place);

    return details.length
        ? `${place.name} — ${details.join(", ")}`
        : `${place.name} — ${place.source || "Localité"}`;
}

function mergePlaceInformation(existing, incoming) {
    const merged = { ...existing };

    [
        "name", "country", "country_code",
        "admin1", "admin2", "admin3",
        "display_name", "osm_type", "osm_id"
    ].forEach(key => {
        if (!merged[key] && incoming[key]) {
            merged[key] = incoming[key];
        }
    });

    if (incoming.extratags && Object.keys(incoming.extratags).length) {
        merged.extratags = {
            ...(merged.extratags || {}),
            ...incoming.extratags
        };
    }

    if (incoming.source === "Open-Meteo") {
        merged.latitude = incoming.latitude;
        merged.longitude = incoming.longitude;
    }

    if (existing.source !== incoming.source) {
        merged.source = "Open-Meteo + OpenStreetMap";
    }

    return merged;
}

function setGeoText(element, value, fallback = "Donnée indisponible") {
    if (!element) return;

    element.textContent =
        value !== undefined &&
        value !== null &&
        String(value).trim() !== ""
            ? value
            : fallback;
}

function formatNumber(value) {
    const number = Number(String(value).replace(",", "."));

    if (!Number.isFinite(number) || number <= 0) return null;

    return new Intl.NumberFormat("fr-FR", {
        maximumFractionDigits: 2
    }).format(number);
}

function formatPopulation(value) {
    const cleaned = String(value || "").replace(/[^\d]/g, "");
    const number = Number(cleaned);

    if (!Number.isFinite(number) || number <= 0) return null;

    return new Intl.NumberFormat("fr-FR").format(number) + " habitants";
}

function formatArea(value) {
    const number = Number(String(value).replace(",", "."));

    if (!Number.isFinite(number) || number <= 0) return null;

    return formatNumber(number) + " km²";
}

// ==========================================
// 4. LIMITER LES REQUÊTES OPENSTREETMAP
// ==========================================

async function fetchNominatim(url) {
    const elapsed = Date.now() - lastNominatimRequest;
    const waitingTime = Math.max(0, 1100 - elapsed);

    if (waitingTime > 0) {
        await new Promise(resolve => setTimeout(resolve, waitingTime));
    }

    lastNominatimRequest = Date.now();
    return fetch(url);
}

// ==========================================
// 5. TRADUCTION MÉTÉO
// ==========================================

function getWeatherInfo(code, isDay = 1) {
    const weatherCodes = {
        0: ["Ensoleillé", "☀️"],
        1: ["Principalement dégagé", "🌤️"],
        2: ["Partiellement nuageux", "⛅"],
        3: ["Couvert", "☁️"],
        45: ["Brouillard", "🌫️"],
        48: ["Brouillard givrant", "🌫️"],
        51: ["Bruine légère", "🌦️"],
        53: ["Bruine modérée", "🌦️"],
        55: ["Bruine dense", "🌧️"],
        61: ["Pluie légère", "🌦️"],
        63: ["Pluie modérée", "🌧️"],
        65: ["Pluie forte", "🌧️"],
        71: ["Neige légère", "🌨️"],
        73: ["Neige modérée", "🌨️"],
        75: ["Neige forte", "❄️"],
        80: ["Averses légères", "🌦️"],
        81: ["Averses modérées", "🌧️"],
        82: ["Fortes averses", "⛈️"],
        95: ["Orage", "⛈️"],
        96: ["Orage avec grêle", "⛈️"],
        99: ["Orage violent", "⛈️"]
    };

    const info = weatherCodes[code] || ["Conditions inconnues", "🌡️"];

    if (code === 0 && !isDay) {
        return ["Ciel dégagé", "🌙"];
    }

    return info;
}

// ==========================================
// 6. RECHERCHE OPEN-METEO
// ==========================================

async function searchOpenMeteo(query) {
    const url =
        "https://geocoding-api.open-meteo.com/v1/search" +
        `?name=${encodeURIComponent(query)}` +
        "&count=100&language=fr&format=json";

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Erreur de recherche Open-Meteo.");
    }

    const data = await response.json();

    return (data.results || []).map(place => ({
        name: place.name || "Localité inconnue",
        country: place.country || "",
        country_code: (place.country_code || "").toUpperCase(),
        admin1: place.admin1 || "",
        admin2: place.admin2 || "",
        admin3: place.admin3 || "",
        latitude: Number(place.latitude),
        longitude: Number(place.longitude),
        source: "Open-Meteo"
    })).filter(place =>
        Number.isFinite(place.latitude) &&
        Number.isFinite(place.longitude)
    );
}

// ==========================================
// 7. RECHERCHE OPENSTREETMAP
// ==========================================

async function searchOpenStreetMap(query) {
    try {
        const url =
            "https://nominatim.openstreetmap.org/search" +
            `?q=${encodeURIComponent(query)}` +
            "&format=jsonv2&addressdetails=1&extratags=1" +
            "&namedetails=1&limit=20&accept-language=fr";

        const response = await fetchNominatim(url);

        if (!response.ok) return [];

        const data = await response.json();

        return data.map(place => {
            const address = place.address || {};

            const locality =
                address.city ||
                address.town ||
                address.village ||
                address.hamlet ||
                address.municipality ||
                address.suburb ||
                "";

            return {
                name: locality || place.name ||
                    (place.display_name || "").split(",")[0],
                country: address.country || "",
                country_code: (address.country_code || "").toUpperCase(),
                admin1:
                    address.state || address.province || address.region || "",
                admin2:
                    address.county ||
                    address.district ||
                    address.municipality ||
                    "",
                admin3: locality,
                latitude: Number(place.lat),
                longitude: Number(place.lon),
                display_name: place.display_name || "",
                osm_type: place.osm_type || "",
                osm_id: place.osm_id || "",
                extratags: place.extratags || {},
                source: "OpenStreetMap"
            };
        }).filter(place =>
            Number.isFinite(place.latitude) &&
            Number.isFinite(place.longitude)
        );

    } catch (error) {
        console.warn("Erreur OpenStreetMap :", error);
        return [];
    }
}

// ==========================================
// 8. FUSION ET DOUBLONS
// ==========================================

function removeDuplicateLocations(locations) {
    const uniqueResults = [];

    locations.forEach(place => {
        const normalizedName = normalizeText(place.name);
        const normalizedCountry = normalizeText(place.country_code);
        const normalizedRegion = normalizeText(place.admin1);

        const duplicateIndex = uniqueResults.findIndex(existing => {
            const sameName =
                normalizeText(existing.name) === normalizedName;

            const sameCountry =
                !existing.country_code ||
                !place.country_code ||
                normalizeText(existing.country_code) === normalizedCountry;

            const sameRegion =
                !existing.admin1 ||
                !place.admin1 ||
                normalizeText(existing.admin1) === normalizedRegion;

            return sameName && sameCountry && sameRegion &&
                distanceBetweenPlaces(existing, place) < 3;
        });

        if (duplicateIndex === -1) {
            uniqueResults.push(place);
        } else {
            uniqueResults[duplicateIndex] =
                mergePlaceInformation(uniqueResults[duplicateIndex], place);
        }
    });

    return uniqueResults;
}

async function findLocations(query) {
    const results = await Promise.allSettled([
        searchOpenMeteo(query),
        searchOpenStreetMap(query)
    ]);

    const openMeteoResults =
        results[0].status === "fulfilled" ? results[0].value : [];

    const osmResults =
        results[1].status === "fulfilled" ? results[1].value : [];

    return removeDuplicateLocations([
        ...osmResults,
        ...openMeteoResults
    ]);
}

// ==========================================
// 9. CHOIX DES LOCALITÉS
// ==========================================

function showLocationChoices(locations) {
    locationPicker.replaceChildren();

    const label = document.createElement("label");
    label.textContent =
        "Plusieurs localités ont été trouvées. Choisissez la bonne :";
    label.style.cssText =
        "display:block;margin:15px 0 10px;color:white;";

    const select = document.createElement("select");
    select.style.cssText =
        "width:100%;padding:12px;border-radius:10px;margin-bottom:12px;";

    locations.forEach((place, index) => {
        const option = document.createElement("option");
        option.value = index;
        option.textContent = getPlaceLabel(place);
        select.appendChild(option);
    });

    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Afficher la météo";
    button.style.cssText =
        "padding:12px 20px;border:0;border-radius:10px;" +
        "background:#8b5cf6;color:white;cursor:pointer;";

    button.addEventListener("click", async () => {
        const selected = locations[Number(select.value)];

        if (selected) {
            locationPicker.replaceChildren();
            await loadWeather(selected);
        }
    });

    locationPicker.append(label, select, button);

    showStatus(
        `${locations.length} localités trouvées. Choisissez votre destination.`
    );
}

// ==========================================
// 10. DÉTECTION DU CODE PAYS ET DRAPEAU
// ==========================================

function getCountryCode(location) {
    const code = String(location?.country_code || "").toUpperCase();

    if (/^[A-Z]{2}$/.test(code)) return code;

    const country = normalizeText(location?.country || "");

    const countries = {
        "republiquedemocratiqueducongo": "CD",
        "democraticrepublicofthecongo": "CD",
        "drc": "CD",
        "congokinshasa": "CD",
        "rdc": "CD",
        "congobrazzaville": "CG",
        "republiqueducongo": "CG",
        "france": "FR",
        "belgique": "BE",
        "belgium": "BE",
        "cameroun": "CM",
        "cameroon": "CM",
        "angola": "AO",
        "rwanda": "RW",
        "burundi": "BI",
        "ouganda": "UG",
        "uganda": "UG",
        "kenya": "KE",
        "tanzanie": "TZ",
        "tanzania": "TZ",
        "etatsunis": "US",
        "unitedstates": "US",
        "canada": "CA",
        "chine": "CN",
        "china": "CN",
        "japon": "JP",
        "japan": "JP",
        "allemagne": "DE",
        "germany": "DE",
        "italie": "IT",
        "italy": "IT",
        "espagne": "ES",
        "spain": "ES",
        "bresil": "BR",
        "brazil": "BR",
        "afriquedusud": "ZA",
        "southafrica": "ZA",
        "nigeria": "NG",
        "senegal": "SN",
        "cotedivoire": "CI",
        "ghana": "GH",
        "maroc": "MA",
        "morocco": "MA",
        "algerie": "DZ",
        "algeria": "DZ",
        "egypte": "EG",
        "egypt": "EG",
        "royaumeuni": "GB",
        "unitedkingdom": "GB",
        "inde": "IN",
        "india": "IN",
        "australie": "AU",
        "australia": "AU"
    };

    return countries[country] || "";
}

function createCountryFlag(countryCode) {
    const code = String(countryCode || "").toUpperCase();

    if (!/^[A-Z]{2}$/.test(code)) return "🌍";

    return String.fromCodePoint(
        ...[...code].map(char => 127397 + char.charCodeAt(0))
    );
}

// ==========================================
// 11. RÉINITIALISER LA FICHE GÉOGRAPHIQUE
// ==========================================

function resetGeographicInformation(location) {
    const countryCode = getCountryCode(location);

    if (countryCode) {
        location.country_code = countryCode;
    }

    setGeoText(geoLocalityName, location.name);
    setGeoText(geoAdministrative, getPlaceDetails(location).join(", "));
    setGeoText(geoCountryName, location.country);

    setGeoText(geoPopulation, "Recherche en cours...");
    setGeoText(geoArea, "Recherche en cours...");
    setGeoText(geoCurrency, "Chargement...");
    setGeoText(geoLanguages, "Chargement...");
    setGeoText(geoContinent, "Chargement...");
    setGeoText(geoTimezone, "Chargement...");

    setGeoText(geoLatitude, Number(location.latitude).toFixed(5));
    setGeoText(geoLongitude, Number(location.longitude).toFixed(5));
    setGeoText(geoSource, "Open-Meteo, OpenStreetMap et Wikidata");

    if (geoCountryFlag) {
        geoCountryFlag.textContent = createCountryFlag(countryCode);
    }

    if (geoPhoto) {
        geoPhoto.removeAttribute("src");
        geoPhoto.alt = `Photo de ${location.name}`;
        geoPhoto.hidden = true;
    }

    if (geoPhotoPlaceholder) {
        geoPhotoPlaceholder.hidden = false;
        geoPhotoPlaceholder.textContent = "Chargement de la photo...";
    }

    if (geoLoading) {
        geoLoading.textContent =
            "Recherche des informations géographiques...";
    }
}

// ==========================================
// 12. INFORMATIONS DU PAYS — WIKIDATA
// ==========================================

async function loadCountryInformation(location, requestId) {
    const code = getCountryCode(location);

    if (!code) {
        setGeoText(geoCurrency, "Code du pays non identifié");
        setGeoText(geoLanguages, "Code du pays non identifié");
        setGeoText(geoContinent, "Code du pays non identifié");
        return;
    }

    location.country_code = code;

    if (geoCountryFlag) {
        geoCountryFlag.textContent = createCountryFlag(code);
    }

    if (countryInformationCache.has(code)) {
        if (requestId === geographyRequestId) {
            displayCountryInformation(
                countryInformationCache.get(code),
                location
            );
        }
        return;
    }

    const sparqlQuery = `
        SELECT DISTINCT ?countryLabel ?currencyLabel
                        ?languageLabel ?continentLabel
        WHERE {
            ?country wdt:P297 "${code}" .

            OPTIONAL { ?country wdt:P38 ?currency . }
            OPTIONAL { ?country wdt:P37 ?language . }
            OPTIONAL { ?country wdt:P30 ?continent . }

            SERVICE wikibase:label {
                bd:serviceParam wikibase:language "fr,en" .
            }
        }
    `;

    const url =
        "https://query.wikidata.org/sparql" +
        `?query=${encodeURIComponent(sparqlQuery)}` +
        "&format=json";

    try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 20000);

        let response;

        try {
            response = await fetch(url, {
                headers: {
                    "Accept": "application/sparql-results+json"
                },
                signal: controller.signal
            });
        } finally {
            clearTimeout(timeout);
        }

        if (!response.ok) {
            throw new Error(`Wikidata HTTP ${response.status}`);
        }

        const result = await response.json();

        if (requestId !== geographyRequestId) return;

        const rows = result.results?.bindings || [];

        if (!rows.length) {
            throw new Error("Aucune information trouvée dans Wikidata.");
        }

        const uniqueValues = variable => [
            ...new Set(
                rows.map(row => row[variable]?.value || "").filter(Boolean)
            )
        ];

        const country = {
            name: uniqueValues("countryLabel")[0] || location.country,
            currencies: uniqueValues("currencyLabel"),
            languages: uniqueValues("languageLabel"),
            continents: uniqueValues("continentLabel")
        };

        if (
            !country.currencies.length &&
            !country.languages.length &&
            !country.continents.length
        ) {
            throw new Error("Les données du pays sont incomplètes.");
        }

        countryInformationCache.set(code, country);

        if (requestId === geographyRequestId) {
            displayCountryInformation(country, location);
        }

        console.log("WeatherNow : informations Wikidata :", country);

    } catch (error) {
        console.warn("Informations Wikidata indisponibles :", error);

        if (requestId === geographyRequestId) {
            setGeoText(geoCurrency, "Informations momentanément indisponibles");
            setGeoText(geoLanguages, "Informations momentanément indisponibles");
            setGeoText(geoContinent, "Informations momentanément indisponibles");
        }
    }
}

function displayCountryInformation(country, location) {
    if (!country) return;

    setGeoText(
        geoCurrency,
        (country.currencies || []).join(", "),
        "Monnaie non renseignée dans Wikidata"
    );

    setGeoText(
        geoLanguages,
        (country.languages || []).join(", "),
        "Langues non renseignées dans Wikidata"
    );

    setGeoText(
        geoContinent,
        (country.continents || []).join(", "),
        "Continent non renseigné dans Wikidata"
    );

    setGeoText(
        geoCountryName,
        country.name || location.country
    );

    if (geoCountryFlag) {
        geoCountryFlag.textContent =
            createCountryFlag(getCountryCode(location));
    }
}

// ==========================================
// 13. DÉTAILS OPENSTREETMAP
// ==========================================

async function getOpenStreetMapDetails(location) {
    const osmType = location.osm_type;
    const osmId = location.osm_id;

    if (!osmType || !osmId) {
        return location.extratags || {};
    }

    const cacheKey = `${osmType}_${osmId}`;

    if (osmDetailsCache.has(cacheKey)) {
        return osmDetailsCache.get(cacheKey);
    }

    const typeMap = {
        node: "N",
        way: "W",
        relation: "R"
    };

    const type = typeMap[String(osmType).toLowerCase()];

    if (!type) return location.extratags || {};

    try {
        const url =
            "https://www.openstreetmap.org/api/0.6/" +
            `${type}/${osmId}.json`;

        const response = await fetch(url);

        if (!response.ok) {
            return location.extratags || {};
        }

        const data = await response.json();
        const element = data.elements?.[0];
        const tags = {
            ...(location.extratags || {}),
            ...(element?.tags || {})
        };

        osmDetailsCache.set(cacheKey, tags);
        return tags;

    } catch (error) {
        console.warn("Détails OpenStreetMap indisponibles :", error);
        return location.extratags || {};
    }
}

// ==========================================
// 14. POPULATION ET SUPERFICIE
// ==========================================

function convertAreaToKm2(value, unitUrl = "") {
    const number = Number(value);

    if (!Number.isFinite(number) || number <= 0) return null;

    if (unitUrl.endsWith("/Q712226")) return number;
    if (unitUrl.endsWith("/Q25343")) return number / 1000000;
    if (unitUrl.endsWith("/Q35852")) return number / 100;
    if (unitUrl.endsWith("/Q232291")) return number * 2.589988;

    return null;
}

async function searchLocalityStatisticsWikidata(location) {
    const latitude = Number(location.latitude);
    const longitude = Number(location.longitude);

    if (
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        !location.name
    ) {
        return null;
    }

    const safeName = String(location.name)
        .replace(/\\/g, "\\\\")
        .replace(/"/g, '\\"');

    const center = `Point(${longitude} ${latitude})`;

    const sparqlQuery = `
        SELECT ?place ?placeLabel ?population ?area
               ?populationDate ?distance
        WHERE {
            SERVICE wikibase:around {
                ?place wdt:P625 ?coordinates .
                bd:serviceParam wikibase:around.center
                    "${center}"^^geo:wktLiteral .
                bd:serviceParam wikibase:around.radius "10" .
                bd:serviceParam wikibase:around.distance ?distance .
            }

            ?place rdfs:label ?placeLabel .

            FILTER(
                LANG(?placeLabel) = "fr" ||
                LANG(?placeLabel) = "en"
            )

            FILTER(
                CONTAINS(LCASE(?placeLabel), LCASE("${safeName}"))
                ||
                CONTAINS(LCASE("${safeName}"), LCASE(?placeLabel))
            )

            OPTIONAL { ?place wdt:P1082 ?population . }

            OPTIONAL {
                ?place p:P1082 ?populationStatement .
                ?populationStatement pq:P585 ?populationDate .
            }

            OPTIONAL { ?place wdt:P2046 ?area . }
        }
        ORDER BY ASC(?distance)
        LIMIT 5
    `;

    const url =
        "https://query.wikidata.org/sparql" +
        `?query=${encodeURIComponent(sparqlQuery)}` +
        "&format=json";

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);

    try {
        const response = await fetch(url, {
            headers: {
                "Accept": "application/sparql-results+json"
            },
            signal: controller.signal
        });

        if (!response.ok) {
            throw new Error(`Wikidata HTTP ${response.status}`);
        }

        const data = await response.json();
        const rows = data.results?.bindings || [];

        const matchingRow = rows.find(row =>
            row.population?.value || row.area?.value
        );

        if (!matchingRow) return null;

        const population = matchingRow.population?.value || null;
        const areaValue = matchingRow.area?.value || null;
        const areaUnitUrl = matchingRow.area?.unit || "";

        const areaKm2 = areaValue
            ? convertAreaToKm2(areaValue, areaUnitUrl)
            : null;

        return {
            name: matchingRow.placeLabel?.value || location.name,
            population: population ? formatPopulation(population) : null,
            area: areaKm2 ? formatArea(areaKm2) : null,
            source: "Wikidata",
            entity: matchingRow.place?.value || "",
            distance: matchingRow.distance?.value || null,
            populationDate: matchingRow.populationDate?.value || null
        };

    } finally {
        clearTimeout(timeout);
    }
}

async function loadLocalityStatistics(location, requestId) {
    setGeoText(geoPopulation, "Recherche des données locales...");
    setGeoText(geoArea, "Recherche des données locales...");

    const cacheKey = [
        normalizeText(location.name),
        Number(location.latitude).toFixed(3),
        Number(location.longitude).toFixed(3)
    ].join("_");

    if (localityStatisticsCache.has(cacheKey)) {
        const cached = localityStatisticsCache.get(cacheKey);

        if (requestId !== geographyRequestId) return;

        setGeoText(
            geoPopulation,
            cached.population,
            "Non renseignée dans les sources disponibles"
        );
        setGeoText(
            geoArea,
            cached.area,
            "Non renseignée dans les sources disponibles"
        );
        setGeoText(geoSource, cached.source);
        return;
    }

    let osmPopulation = null;
    let osmArea = null;

    try {
        const tags = await getOpenStreetMapDetails(location);

        if (requestId !== geographyRequestId) return;

        const populationValue =
            tags.population ||
            tags["population:total"] ||
            tags["population:persons"] ||
            "";

        osmPopulation = formatPopulation(populationValue);

        const areaValue =
            tags.land_area ||
            tags.area_km2 ||
            tags.area ||
            tags.square_km ||
            "";

        if (areaValue) {
            const rawArea = String(areaValue)
                .replace(/\s/g, "")
                .replace(",", ".");

            const match = rawArea.match(
                /^(\d+(?:\.\d+)?)(km2|km²|ha|m2|m²)?$/i
            );

            if (match) {
                let number = Number(match[1]);
                const unit = (match[2] || "").toLowerCase();

                if (unit === "ha") number /= 100;
                if (unit === "m2" || unit === "m²") {
                    number /= 1000000;
                }

                if (unit) osmArea = formatArea(number);
            }
        }

    } catch (error) {
        console.warn("Statistiques OpenStreetMap indisponibles :", error);
    }

    if (requestId !== geographyRequestId) return;

    let wikidataStatistics = null;

    if (!osmPopulation || !osmArea) {
        try {
            wikidataStatistics =
                await searchLocalityStatisticsWikidata(location);
        } catch (error) {
            console.warn("Statistiques Wikidata indisponibles :", error);
        }
    }

    if (requestId !== geographyRequestId) return;

    const finalPopulation =
        osmPopulation || wikidataStatistics?.population || null;

    const finalArea =
        osmArea || wikidataStatistics?.area || null;

    let source = "Statistiques locales non disponibles";

    if (osmPopulation && osmArea) {
        source = "Statistiques : OpenStreetMap";
    } else if (wikidataStatistics && (osmPopulation || osmArea)) {
        source = "Statistiques : OpenStreetMap + Wikidata";
    } else if (osmPopulation || osmArea) {
        source = "Statistiques : OpenStreetMap";
    } else if (wikidataStatistics) {
        source = "Statistiques : Wikidata";
    }

    const result = {
        population: finalPopulation,
        area: finalArea,
        source
    };

    localityStatisticsCache.set(cacheKey, result);

    setGeoText(
        geoPopulation,
        finalPopulation,
        "Non renseignée dans les sources disponibles"
    );
    setGeoText(
        geoArea,
        finalArea,
        "Non renseignée dans les sources disponibles"
    );
    setGeoText(geoSource, source);

    console.log("WeatherNow : statistiques géographiques :", result);
}

// ==========================================
// 15. PHOTO DE LA LOCALITÉ — WIKIMEDIA
// ==========================================

async function loadLocalityPhoto(location, requestId) {
    if (!geoPhoto) return;

    const searchTerms = [
        location.name,
        location.country,
        "landscape"
    ].filter(Boolean).join(" ");

    try {
        const url =
            "https://commons.wikimedia.org/w/api.php" +
            "?action=query&generator=search" +
            `&gsrsearch=${encodeURIComponent(searchTerms)}` +
            "&gsrnamespace=6&gsrlimit=15" +
            "&prop=imageinfo&iiprop=url&iiurlwidth=1000" +
            "&format=json&origin=*";

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Recherche de photo indisponible.");
        }

        const data = await response.json();

        if (requestId !== geographyRequestId) return;

        const pages = data.query?.pages
            ? Object.values(data.query.pages)
            : [];

        const excludedWords =
            /map|locator|coat.of.arms|blason|logo|flag|drapeau|emblem|seal|icon|diagram/i;

        const candidates = pages.filter(page => {
            const title = page.title || "";
            const info = page.imageinfo?.[0];
            const imageUrl = info?.thumburl || info?.url;

            return imageUrl &&
                imageUrl.startsWith("https://") &&
                !excludedWords.test(title) &&
                !/\.svg$/i.test(title);
        });

        if (!candidates.length) {
            showPhotoPlaceholder(
                "Aucune photo réelle trouvée pour cette localité."
            );
            return;
        }

        const imageInfo = candidates[0].imageinfo[0];
        const imageUrl = imageInfo.thumburl || imageInfo.url;

        geoPhoto.onload = () => {
            if (requestId !== geographyRequestId) return;
            geoPhoto.hidden = false;
            if (geoPhotoPlaceholder) {
                geoPhotoPlaceholder.hidden = true;
            }
        };

        geoPhoto.onerror = () => {
            if (requestId === geographyRequestId) {
                showPhotoPlaceholder("Impossible de charger cette photo.");
            }
        };

        geoPhoto.src = imageUrl;
        geoPhoto.alt = `Photo de ${location.name}`;

    } catch (error) {
        console.warn("Photo de la localité :", error);

        if (requestId === geographyRequestId) {
            showPhotoPlaceholder("Photo momentanément indisponible.");
        }
    }
}

function showPhotoPlaceholder(message) {
    if (geoPhoto) {
        geoPhoto.hidden = true;
        geoPhoto.removeAttribute("src");
    }

    if (geoPhotoPlaceholder) {
        geoPhotoPlaceholder.hidden = false;
        geoPhotoPlaceholder.textContent = message;
    }
}

// ==========================================
// 16. CHARGER LES INFORMATIONS GÉOGRAPHIQUES
// ==========================================

async function loadGeographicInformation(location, timezone) {
    const requestId = ++geographyRequestId;

    // Normaliser le code pays avant de réinitialiser la fiche.
    location.country_code = getCountryCode(location);

    // Afficher immédiatement les informations de base et le drapeau.
    resetGeographicInformation(location);

    setGeoText(
        geoTimezone,
        timezone,
        "Fuseau horaire indisponible"
    );

    if (geoLoading) {
        geoLoading.textContent =
            "Chargement des informations géographiques...";
    }

    await Promise.allSettled([
        loadCountryInformation(location, requestId),
        loadLocalityStatistics(location, requestId),
        loadLocalityPhoto(location, requestId)
    ]);

    if (requestId !== geographyRequestId) return;

    if (geoLoading) {
        geoLoading.textContent =
            "Recherche géographique terminée.";
    }

    console.log("WeatherNow : fiche géographique actualisée.");
}

// ==========================================
// 17. METTRE À JOUR LA CARTE
// ==========================================

function updateWeatherMap(location) {
    if (!weatherMap) return;

    const latitude = Number(location.latitude);
    const longitude = Number(location.longitude);

    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return;

    const coordinates = [latitude, longitude];

    weatherMap.setView(
        coordinates,
        Math.max(weatherMap.getZoom(), 8),
        { animate: true }
    );

    if (selectedMarker) {
        selectedMarker.setLatLng(coordinates);
    } else {
        selectedMarker = L.marker(coordinates).addTo(weatherMap);
    }

    const popupContent = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = location.name;

    const details = document.createElement("div");
    details.textContent = getPlaceDetails(location).join(", ");

    const coordinatesText = document.createElement("div");
    coordinatesText.textContent =
        `Latitude : ${latitude.toFixed(4)} — Longitude : ${longitude.toFixed(4)}`;

    popupContent.append(title);

    if (details.textContent) popupContent.append(details);

    popupContent.append(coordinatesText);
    selectedMarker.bindPopup(popupContent);
}

// ==========================================
// 18. GÉOCODAGE INVERSÉ
// ==========================================

async function reverseGeocode(latitude, longitude) {
    const cacheKey = `${latitude.toFixed(3)},${longitude.toFixed(3)}`;

    if (reverseGeocodeCache.has(cacheKey)) {
        return reverseGeocodeCache.get(cacheKey);
    }

    try {
        const url =
            "https://nominatim.openstreetmap.org/reverse" +
            `?lat=${latitude}&lon=${longitude}` +
            "&format=jsonv2&addressdetails=1&extratags=1" +
            "&namedetails=1&zoom=10&accept-language=fr";

        const response = await fetchNominatim(url);

        if (!response.ok) return null;

        const data = await response.json();
        const address = data.address || {};

        const locality =
            address.city ||
            address.town ||
            address.village ||
            address.hamlet ||
            address.municipality ||
            address.suburb ||
            address.county ||
            data.name ||
            "";

        if (!locality) return null;

        const result = {
            name: locality,
            country: address.country || "",
            country_code: (address.country_code || "").toUpperCase(),
            admin1:
                address.state || address.province || address.region || "",
            admin2:
                address.county ||
                address.district ||
                address.municipality ||
                "",
            admin3:
                address.city ||
                address.town ||
                address.village ||
                address.hamlet ||
                address.suburb ||
                "",
            latitude,
            longitude,
            display_name: data.display_name || "",
            osm_type: data.osm_type || "",
            osm_id: data.osm_id || "",
            extratags: data.extratags || {},
            source: "OpenStreetMap"
        };

        reverseGeocodeCache.set(cacheKey, result);
        return result;

    } catch (error) {
        console.warn("Géocodage inversé indisponible :", error);
        return null;
    }
}

// ==========================================
// 19. PRÉVISIONS MÉTÉO HEURE PAR HEURE
// ==========================================

function renderHourlyForecast(hourlyData, currentData) {
    if (!hourlyForecastContainer) return;

    hourlyForecastContainer.replaceChildren();

    if (
        !hourlyData ||
        !Array.isArray(hourlyData.time) ||
        hourlyData.time.length === 0
    ) {
        hourlyForecastContainer.textContent =
            "Les prévisions horaires ne sont pas disponibles.";

        if (hourlyForecastStatus) {
            hourlyForecastStatus.textContent =
                "Aucune donnée horaire reçue.";
        }
        return;
    }

    const currentTime = currentData?.time || "";
    let startIndex = hourlyData.time.findIndex(time => time >= currentTime);

    if (startIndex < 0) startIndex = 0;

    const endIndex = Math.min(
        startIndex + 24,
        hourlyData.time.length
    );

    const currentDate = currentTime.slice(0, 10);

    for (let index = startIndex; index < endIndex; index++) {
        const timeValue = hourlyData.time[index];
        const hourValue = timeValue.slice(11, 16);
        const dateValue = timeValue.slice(0, 10);

        let dayLabel = "Après-demain";

        if (dateValue === currentDate) {
            dayLabel = "Aujourd'hui";
        } else if (
            currentDate &&
            dateValue === getNextDateString(currentDate)
        ) {
            dayLabel = "Demain";
        }

        const temp = hourlyData.temperature_2m?.[index];
        const humidityValue = hourlyData.relative_humidity_2m?.[index];
        const rainProbability =
            hourlyData.precipitation_probability?.[index];
        const rainAmount = hourlyData.precipitation?.[index];
        const windSpeed = hourlyData.wind_speed_10m?.[index];
        const weatherCode = hourlyData.weather_code?.[index];
        const isDay = hourlyData.is_day?.[index] ?? 1;

        const weather = getWeatherInfo(weatherCode, isDay);

        const card = document.createElement("article");
        card.className = "hourly-forecast-card";

        const day = document.createElement("p");
        day.className = "hourly-day";
        day.textContent = dayLabel;

        const hour = document.createElement("h3");
        hour.className = "hourly-time";
        hour.textContent = hourValue;

        const icon = document.createElement("div");
        icon.className = "hourly-weather-icon";
        icon.textContent = weather[1];
        icon.setAttribute("aria-label", weather[0]);

        const description = document.createElement("p");
        description.className = "hourly-description";
        description.textContent = weather[0];

        const temperatureElement = document.createElement("h3");
        temperatureElement.className = "hourly-temperature";
        temperatureElement.textContent = formatTemperature(temp);

        const rain = document.createElement("p");
        rain.className = "hourly-detail";
        rain.textContent = `🌧️ Pluie : ${rainProbability ?? "--"} %`;

        const precipitation = document.createElement("p");
        precipitation.className = "hourly-detail";
        precipitation.textContent =
            `💧 Précipitations : ${rainAmount ?? "--"} mm`;

        const humidityElement = document.createElement("p");
        humidityElement.className = "hourly-detail";
        humidityElement.textContent =
            `💦 Humidité : ${humidityValue ?? "--"} %`;

        const windElement = document.createElement("p");
        windElement.className = "hourly-detail";
        windElement.textContent =
            `💨 Vent : ${windSpeed ?? "--"} km/h`;

        card.append(
            day,
            hour,
            icon,
            description,
            temperatureElement,
            rain,
            precipitation,
            humidityElement,
            windElement
        );

        hourlyForecastContainer.appendChild(card);
    }

    if (hourlyForecastStatus) {
        hourlyForecastStatus.textContent =
            `Prévisions horaires actualisées : ${endIndex - startIndex} heures affichées.`;
    }
}

function getNextDateString(dateString) {
    const [year, month, day] = dateString.split("-").map(Number);
    const nextDate = new Date(Date.UTC(year, month - 1, day + 1));

    return [
        nextDate.getUTCFullYear(),
        String(nextDate.getUTCMonth() + 1).padStart(2, "0"),
        String(nextDate.getUTCDate()).padStart(2, "0")
    ].join("-");
}

// ==========================================
// 20. AFFICHER LA MÉTÉO
// ==========================================

async function loadWeather(location) {
    const requestId = ++weatherRequestId;

    try {
        showStatus(`Récupération de la météo pour ${location.name}...`);

        if (forecastContainer) {
            forecastContainer.innerHTML =
                "<p>Chargement des prévisions...</p>";
        }

        if (hourlyForecastContainer) {
            hourlyForecastContainer.replaceChildren();

            const loading = document.createElement("p");
            loading.textContent =
                "Chargement des prévisions heure par heure...";

            hourlyForecastContainer.appendChild(loading);
        }

        if (hourlyForecastStatus) {
            hourlyForecastStatus.textContent =
                "Récupération des données horaires...";
        }

        const url =
            "https://api.open-meteo.com/v1/forecast" +
            `?latitude=${location.latitude}` +
            `&longitude=${location.longitude}` +
            "&current=temperature_2m,relative_humidity_2m," +
            "apparent_temperature,is_day,precipitation," +
            "weather_code,wind_speed_10m" +
            "&hourly=temperature_2m,relative_humidity_2m," +
            "precipitation_probability,precipitation," +
            "weather_code,wind_speed_10m,is_day" +
            "&daily=weather_code,temperature_2m_max,temperature_2m_min" +
            "&timezone=auto&forecast_days=7";

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Impossible de récupérer les données météo.");
        }

        const data = await response.json();

        if (requestId !== weatherRequestId) return;

        if (!data.current || !data.daily) {
            throw new Error("Les données météo sont incomplètes.");
        }

        latestWeatherData = data;

        if (cityName) cityName.textContent = location.name;

        renderCurrent(data.current);

        renderHourlyForecast(data.hourly, data.current);

        renderForecast(data.daily.time.map((date, index) => ({
            date,
            weather_code: data.daily.weather_code?.[index],
            temperature_2m_max: data.daily.temperature_2m_max?.[index],
            temperature_2m_min: data.daily.temperature_2m_min?.[index]
        })));

        const area = [
            location.admin3,
            location.admin2,
            location.admin1,
            location.country
        ].filter(Boolean);

        showStatus(
            `Météo actualisée pour ${location.name}` +
            (area.length ? ` — ${area.join(", ")}` : "") +
            "."
        );

        // Chargement de la fiche géographique et de la carte.
        loadGeographicInformation(location, data.timezone || "");
        updateWeatherMap(location);

        console.log("WeatherNow : météo chargée !");
        console.log("Localité :", location);
        console.log("Données météo :", data);

    } catch (error) {
        if (requestId !== weatherRequestId) return;

        showStatus(error.message);

        if (forecastContainer) {
            forecastContainer.innerHTML =
                "<p>Prévisions indisponibles.</p>";
        }

        if (hourlyForecastContainer) {
            hourlyForecastContainer.replaceChildren();

            const message = document.createElement("p");
            message.textContent =
                "Prévisions horaires momentanément indisponibles.";

            hourlyForecastContainer.appendChild(message);
        }

        if (hourlyForecastStatus) {
            hourlyForecastStatus.textContent =
                "Impossible de charger les données horaires.";
        }

        console.error("Erreur WeatherNow :", error);
    }
}

// ==========================================
// 21. RECHERCHE D'UNE LOCALITÉ
// ==========================================

async function searchWeather(query) {
    const requestId = ++searchRequestId;

    try {
        const cleanQuery = query.trim();

        if (!cleanQuery) {
            showStatus("Veuillez saisir une localité.");
            return;
        }

        locationPicker.replaceChildren();
        showStatus(`Recherche mondiale de ${cleanQuery}...`);

        if (searchButton) searchButton.disabled = true;

        const locations = await findLocations(cleanQuery);

        if (requestId !== searchRequestId) return;

        if (locations.length === 0) {
            throw new Error(
                "Aucune localité trouvée. Vérifiez le nom ou ajoutez le pays."
            );
        }

        if (locations.length === 1) {
            await loadWeather(locations[0]);
            return;
        }

        showLocationChoices(locations);

    } catch (error) {
        if (requestId !== searchRequestId) return;

        showStatus(error.message);

        if (forecastContainer) {
            forecastContainer.innerHTML =
                "<p>Prévisions indisponibles.</p>";
        }

        console.error("Recherche WeatherNow :", error);

    } finally {
        if (requestId === searchRequestId && searchButton) {
            searchButton.disabled = false;
        }
    }
}

// ==========================================
// 22. FORMULAIRE DE RECHERCHE
// ==========================================

if (searchForm) {
    searchForm.addEventListener("submit", event => {
        event.preventDefault();

        const city = searchInput?.value.trim() || "";

        if (!city) {
            showStatus("Veuillez saisir une localité.");
            searchInput?.focus();
            return;
        }

        searchWeather(city);
    });
}

if (temperatureUnitButton) {
    temperatureUnitButton.addEventListener("click", () => {
        temperatureUnit = temperatureUnit === "C" ? "F" : "C";
        refreshTemperatureDisplays();
    });

    temperatureUnitButton.textContent = "Afficher °F";
}

// Styles du bouton de conversion.
const temperatureToggleStyle = document.createElement("style");
temperatureToggleStyle.textContent = `
    .temperature-unit-toggle {
        margin-left: 12px;
        padding: 9px 14px;
        border: 1px solid rgba(255,255,255,.25);
        border-radius: 10px;
        background: rgba(255,255,255,.10);
        color: inherit;
        font: inherit;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
        transition: background .2s ease, transform .2s ease;
    }

    .temperature-unit-toggle:hover {
        background: rgba(255,255,255,.18);
        transform: translateY(-2px);
    }

    @media (max-width: 520px) {
        .temperature-unit-toggle {
            margin: 10px 0 0;
        }
    }
`;
document.head.appendChild(temperatureToggleStyle);

// ==========================================
// 23. GÉOLOCALISATION
// ==========================================

if (locationButton) {
    locationButton.addEventListener("click", () => {
        if (!navigator.geolocation) {
            showStatus(
                "Votre navigateur ne prend pas en charge la géolocalisation."
            );
            return;
        }

        showStatus("Recherche de votre position...");
        locationButton.disabled = true;

        navigator.geolocation.getCurrentPosition(
            async position => {
                const location = {
                    name: "Ma position",
                    country: "",
                    country_code: "",
                    admin1: "",
                    admin2: "",
                    admin3: "",
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                    source: "Géolocalisation"
                };

                locationPicker.replaceChildren();

                const identified = await reverseGeocode(
                    location.latitude,
                    location.longitude
                );

                if (identified) {
                    Object.assign(location, identified);
                }

                await loadWeather(location);
                locationButton.disabled = false;
            },

            error => {
                let message = "Impossible de récupérer votre position.";

                if (error.code === 1) {
                    message = "Vous devez autoriser l'accès à votre position.";
                } else if (error.code === 2) {
                    message = "Votre position est actuellement indisponible.";
                } else if (error.code === 3) {
                    message = "La recherche de votre position a expiré.";
                }

                showStatus(message);
                locationButton.disabled = false;
            },

            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 60000
            }
        );
    });
}

// ==========================================
// 24. COMMANDES PERSONNALISÉES DE LA CARTE
// ==========================================

function createWeatherMapControl() {
    const WeatherControl = L.Control.extend({
        options: { position: "bottomleft" },

        onAdd: function () {
            const container = L.DomUtil.create(
                "div",
                "weather-map-control"
            );

            container.style.cssText = `
                width:245px;max-width:calc(100vw - 100px);
                padding:13px;border-radius:13px;
                background:rgba(10,17,40,.94);color:white;
                box-shadow:0 4px 18px rgba(0,0,0,.35);
                border:1px solid rgba(255,255,255,.16);
                font-family:Arial,sans-serif;box-sizing:border-box;
            `;

            L.DomEvent.disableClickPropagation(container);
            L.DomEvent.disableScrollPropagation(container);

            const heading = document.createElement("div");
            heading.textContent = "🌦️ CONTRÔLES MÉTÉO";
            heading.style.cssText =
                "font-weight:bold;font-size:12px;margin-bottom:10px;letter-spacing:.5px;";

            const radarButton = document.createElement("button");
            radarButton.type = "button";
            radarButton.textContent = "⏳ Chargement du radar...";
            radarButton.disabled = true;
            radarButton.style.cssText = `
                width:100%;padding:10px;border:0;border-radius:8px;
                background:#334155;color:white;font-weight:bold;
                cursor:pointer;font-size:12px;margin-bottom:10px;
            `;

            radarControlButton = radarButton;

            radarButton.addEventListener("click", () => {
                if (!radarLayer || !radarAvailable) return;

                if (weatherMap.hasLayer(radarLayer)) {
                    weatherMap.removeLayer(radarLayer);
                } else {
                    radarLayer.addTo(weatherMap);
                }

                updateRadarControl();
            });

            const divider = document.createElement("div");
            divider.style.cssText =
                "height:1px;background:rgba(255,255,255,.2);margin:5px 0 10px;";

            const legendTitle = document.createElement("div");
            legendTitle.textContent = "LÉGENDE DE LA CARTE";
            legendTitle.style.cssText =
                "font-weight:bold;font-size:11px;margin-bottom:8px;";

            const legend = document.createElement("div");

            [
                ["🛰️", "Images satellite"],
                ["🏷️", "Noms des villes et frontières"],
                ["🌧️", "Radar des précipitations"]
            ].forEach(([symbol, label]) => {
                const line = document.createElement("div");
                line.style.cssText =
                    "display:flex;align-items:center;gap:8px;font-size:11px;margin:6px 0;";

                const icon = document.createElement("span");
                icon.textContent = symbol;

                const text = document.createElement("span");
                text.textContent = label;

                line.append(icon, text);
                legend.appendChild(line);
            });

            const status = document.createElement("div");
            status.textContent = "En attente du radar...";
            status.style.cssText =
                "font-size:10px;line-height:1.4;color:#cbd5e1;margin-top:8px;";

            radarLegendStatus = status;

            container.append(
                heading,
                radarButton,
                divider,
                legendTitle,
                legend,
                status
            );

            return container;
        }
    });

    new WeatherControl().addTo(weatherMap);
}

// ==========================================
// 25. BOUTON RADAR
// ==========================================

function updateRadarControl() {
    if (!radarControlButton || !radarLayer || !weatherMap) return;

    const radarIsVisible = weatherMap.hasLayer(radarLayer);

    radarControlButton.disabled = !radarAvailable;

    radarControlButton.textContent = radarIsVisible
        ? "🌧️ Désactiver le radar"
        : "🌧️ Activer le radar";

    radarControlButton.style.background = radarIsVisible
        ? "#2563eb"
        : "#475569";

    radarControlButton.style.opacity = radarAvailable ? "1" : "0.6";
}

// ==========================================
// 26. INITIALISER LA CARTE MONDIALE
// ==========================================

function initializeWeatherMap() {
    const mapElement = document.getElementById("weather-map");

    if (!mapElement) {
        console.error("WeatherNow : emplacement de la carte introuvable.");
        return;
    }

    if (typeof L === "undefined") {
        console.error("WeatherNow : Leaflet n'est pas chargé.");
        return;
    }

    if (mapElement._leaflet_id) return;

    weatherMap = L.map("weather-map", {
        center: [20, 0],
        zoom: 2,
        minZoom: 2,
        maxZoom: 18,
        zoomControl: true,
        scrollWheelZoom: true
    });

    const satelliteLayer = L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        {
            attribution:
                "Tiles © Esri — Sources: Esri, Maxar, Earthstar Geographics",
            maxZoom: 18,
            minZoom: 2
        }
    );

    const streetLayer = L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
        {
            attribution:
                "Sources: Esri, HERE, Garmin, USGS, OpenStreetMap contributors",
            maxZoom: 18,
            minZoom: 2
        }
    );

    const labelsLayer = L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
        {
            attribution: "Esri — World Boundaries and Places",
            maxZoom: 18,
            minZoom: 2,
            pane: "overlayPane"
        }
    );

    satelliteLayer.addTo(weatherMap);
    labelsLayer.addTo(weatherMap);

    const baseLayers = {
        "🌍 Satellite hybride": satelliteLayer,
        "🗺️ Carte routière": streetLayer
    };

    const overlayLayers = {
        "🏷️ Noms des villes et frontières": labelsLayer
    };

    mapLayerControl = L.control.layers(
        baseLayers,
        overlayLayers,
        {
            collapsed: false,
            position: "topright"
        }
    );

    mapLayerControl.addTo(weatherMap);
    createWeatherMapControl();

    satelliteLayer.on("tileerror", error => {
        console.warn("Erreur satellite Esri :", error);
    });

    streetLayer.on("tileerror", error => {
        console.warn("Erreur carte routière Esri :", error);
    });

    labelsLayer.on("tileerror", error => {
        console.warn("Erreur des noms géographiques :", error);
    });

    weatherMap.on("overlayadd", event => {
        if (event.layer === radarLayer) updateRadarControl();
    });

    weatherMap.on("overlayremove", event => {
        if (event.layer === radarLayer) updateRadarControl();
    });

    // CLIC SUR LA CARTE
    weatherMap.on("click", async event => {
        const latitude = event.latlng.lat;
        const longitude = event.latlng.lng;
        const clickId = ++mapClickRequestId;

        let selectedLocation = {
            name: "Point sélectionné sur la carte",
            country: "",
            country_code: "",
            admin1: "",
            admin2: "",
            admin3: "",
            latitude,
            longitude,
            source: "Carte interactive"
        };

        if (selectedMarker) {
            selectedMarker.setLatLng(event.latlng);
        } else {
            selectedMarker = L.marker(event.latlng).addTo(weatherMap);
        }

        const popupContent = document.createElement("div");
        const title = document.createElement("strong");
        title.textContent = "Identification de la localité...";

        const coordinates = document.createElement("div");
        coordinates.textContent =
            `Latitude : ${latitude.toFixed(4)} — Longitude : ${longitude.toFixed(4)}`;

        const loading = document.createElement("div");
        loading.textContent = "Recherche du nom géographique...";

        popupContent.append(title, coordinates, loading);

        selectedMarker.bindPopup(popupContent).openPopup();
        showStatus("Identification de la localité sélectionnée...");

        const identified = await reverseGeocode(latitude, longitude);

        if (clickId !== mapClickRequestId) return;

        if (identified) {
            selectedLocation = {
                ...selectedLocation,
                ...identified,
                latitude,
                longitude,
                source: "Carte interactive + OpenStreetMap"
            };
        }

        const newPopup = document.createElement("div");
        const newTitle = document.createElement("strong");
        newTitle.textContent = selectedLocation.name;

        const geographicDetails = document.createElement("div");
        geographicDetails.textContent =
            getPlaceDetails(selectedLocation).join(", ");

        const newCoordinates = document.createElement("div");
        newCoordinates.textContent =
            `Latitude : ${latitude.toFixed(4)} — Longitude : ${longitude.toFixed(4)}`;

        newPopup.append(newTitle);

        if (geographicDetails.textContent) {
            newPopup.append(geographicDetails);
        }

        newPopup.append(newCoordinates);

        selectedMarker.bindPopup(newPopup).openPopup();

        locationPicker.replaceChildren();
        await loadWeather(selectedLocation);
    });

    setTimeout(() => weatherMap.invalidateSize(), 500);

    loadRainViewerRadar();

    console.log("WeatherNow : carte hybride mondiale initialisée.");
}

// ==========================================
// 27. RADAR RAINVIEWER
// ==========================================

async function loadRainViewerRadar() {
    try {
        showRadarMessage("Chargement du radar météorologique...");

        const response = await fetch(
            "https://api.rainviewer.com/public/weather-maps.json"
        );

        if (!response.ok) {
            throw new Error("Radar momentanément indisponible.");
        }

        const radarData = await response.json();

        const frames =
            radarData.radar && radarData.radar.past
                ? radarData.radar.past
                : [];

        if (!radarData.host || frames.length === 0) {
            throw new Error("Aucune image radar récente disponible.");
        }

        const latestFrame = frames[frames.length - 1];

        const radarUrl =
            `${radarData.host}${latestFrame.path}` +
            "/256/{z}/{x}/{y}/2/1_0.png";

        radarLayer = L.tileLayer(radarUrl, {
            attribution:
                'Radar météo : <a href="https://www.rainviewer.com/" target="_blank" rel="noopener">RainViewer</a>',
            opacity: 0.65,
            minZoom: 2,
            maxZoom: 18,
            maxNativeZoom: 7,
            tileSize: 256,
            zIndex: 10
        });

        radarLayer.on("tileerror", error => {
            console.warn("Erreur de chargement du radar :", error);
        });

        radarLayer.addTo(weatherMap);
        radarAvailable = true;

        if (mapLayerControl) {
            mapLayerControl.addOverlay(
                radarLayer,
                "🌧️ Radar des précipitations"
            );
        }

        updateRadarControl();

        const radarDate = new Date(latestFrame.time * 1000);

        showRadarMessage(
            "Radar chargé — image : " +
            radarDate.toLocaleTimeString("fr-FR")
        );

        console.log("WeatherNow : radar RainViewer chargé.", latestFrame);

    } catch (error) {
        radarAvailable = false;
        updateRadarControl();

        console.warn("WeatherNow : radar indisponible.", error);

        showRadarMessage(
            "Radar indisponible pour le moment. Les prévisions restent accessibles."
        );
    }
}

// ==========================================
// 28. INITIALISATION
// ==========================================

initializeWeatherMap();
searchWeather("Kinshasa");