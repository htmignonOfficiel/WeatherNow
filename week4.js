/* ==========================================
   WEATHER NOW — SKILLME SEMAINE 4
   Villes favorites et préférences persistantes
========================================== */
(() => {
    "use strict";

    const KEYS = {
        favorites: "weathernow:favorites:v1",
        lastCity: "weathernow:last-city:v1",
        unit: "weathernow:temperature-unit:v1"
    };

    const cityTitle = document.getElementById("city-name");
    const searchInput = document.getElementById("city-search");
    const status = document.getElementById("status-message");
    const saveButton = document.getElementById("save-city-button");
    const favoritesList = document.getElementById("saved-cities-list");
    const favoritesStatus = document.getElementById("saved-cities-status");
    const unitButton = document.getElementById("temperature-unit-toggle");

    let favorites = loadFavorites();
    let currentCity = null;

    function announce(message) {
        if (favoritesStatus) favoritesStatus.textContent = message;
    }

    function storageRead(key) {
        try { return localStorage.getItem(key); }
        catch (error) {
            console.warn("WeatherNow : lecture du stockage impossible.", error);
            return null;
        }
    }

    function storageWrite(key, value) {
        try { localStorage.setItem(key, value); return true; }
        catch (error) {
            console.warn("WeatherNow : écriture du stockage impossible.", error);
            announce("La sauvegarde locale est indisponible dans ce navigateur.");
            return false;
        }
    }

    function normalizeName(value) {
        return String(value || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLocaleLowerCase()
            .trim()
            .replace(/\s+/g, " ");
    }

    function validCoordinates(city) {
        const lat = Number(city?.latitude);
        const lon = Number(city?.longitude);
        return Number.isFinite(lat) && Number.isFinite(lon) &&
            lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180;
    }

    function cleanCity(city) {
        if (!city || typeof city.name !== "string" || !city.name.trim() ||
            !validCoordinates(city)) return null;
        return {
            name: city.name.trim(),
            country: typeof city.country === "string" ? city.country : "",
            country_code: typeof city.country_code === "string" ? city.country_code : "",
            admin1: typeof city.admin1 === "string" ? city.admin1 : "",
            admin2: typeof city.admin2 === "string" ? city.admin2 : "",
            admin3: typeof city.admin3 === "string" ? city.admin3 : "",
            latitude: Number(city.latitude),
            longitude: Number(city.longitude),
            source: "WeatherNow"
        };
    }

    function sameCity(a, b) {
        const sameCoordinates =
            Math.abs(Number(a.latitude) - Number(b.latitude)) < 0.005 &&
            Math.abs(Number(a.longitude) - Number(b.longitude)) < 0.005;
        const sameIdentity =
            normalizeName(a.name) === normalizeName(b.name) &&
            normalizeName(a.country) === normalizeName(b.country);
        return sameCoordinates || sameIdentity;
    }

    function loadFavorites() {
        try {
            const raw = storageRead(KEYS.favorites);
            const parsed = raw ? JSON.parse(raw) : [];
            if (!Array.isArray(parsed)) return [];
            const valid = parsed.map(cleanCity).filter(Boolean);
            return valid.filter((city, index, list) =>
                list.findIndex(other => sameCity(city, other)) === index
            );
        } catch (error) {
            console.warn("WeatherNow : favoris corrompus, liste réinitialisée.", error);
            return [];
        }
    }

    function saveFavorites() {
        return storageWrite(KEYS.favorites, JSON.stringify(favorites));
    }

    function isSaved(city) {
        return Boolean(city && favorites.some(item => sameCity(item, city)));
    }

    function updateSaveButton() {
        if (!saveButton) return;
        const saved = isSaved(currentCity);
        saveButton.disabled = !currentCity;
        saveButton.textContent = saved
            ? "★ Ville enregistrée"
            : "☆ Enregistrer cette ville";
        saveButton.setAttribute("aria-pressed", saved ? "true" : "false");
    }

    function renderFavorites() {
        if (!favoritesList) return;
        favoritesList.replaceChildren();

        if (favorites.length === 0) {
            const empty = document.createElement("p");
            empty.className = "saved-cities-empty";
            empty.textContent = "Aucune ville enregistrée. Recherchez une localité puis ajoutez-la à vos favoris.";
            favoritesList.appendChild(empty);
            return;
        }

        favorites.forEach(city => {
            const chip = document.createElement("div");
            chip.className = "saved-city-chip";

            const load = document.createElement("button");
            load.type = "button";
            load.className = "saved-city-load";
            load.textContent = city.country ? city.name + " · " + city.country : city.name;
            load.setAttribute("aria-label", "Charger la météo de " + city.name);
            load.addEventListener("click", async () => {
                if (typeof window.loadWeather !== "function") {
                    announce("Le chargement météo n'est pas encore prêt.");
                    return;
                }
                if (searchInput) searchInput.value = city.name;
                announce("Chargement de " + city.name + "…");
                await window.loadWeather({ ...city, source: "Ville favorite" });
            });

            const remove = document.createElement("button");
            remove.type = "button";
            remove.className = "saved-city-remove";
            remove.textContent = "×";
            remove.title = "Supprimer " + city.name;
            remove.setAttribute("aria-label", "Supprimer " + city.name + " des favoris");
            remove.addEventListener("click", () => {
                favorites = favorites.filter(item => !sameCity(item, city));
                saveFavorites();
                renderFavorites();
                updateSaveButton();
                announce(city.name + " a été supprimée des favoris.");
            });

            chip.append(load, remove);
            favoritesList.appendChild(chip);
        });
    }

    function saveCurrentCity() {
        const city = cleanCity(currentCity);
        if (!city) {
            announce("Attendez que la météo d'une localité soit chargée.");
            return;
        }
        if (isSaved(city)) {
            announce(city.name + " est déjà dans vos villes favorites.");
            updateSaveButton();
            return;
        }
        favorites.push(city);
        saveFavorites();
        renderFavorites();
        updateSaveButton();
        announce(city.name + " a été ajoutée à vos villes favorites.");
    }

    if (saveButton) saveButton.addEventListener("click", saveCurrentCity);

    // Intercepte le chargement central sans modifier le moteur météo.
    if (typeof window.loadWeather === "function") {
        const originalLoadWeather = window.loadWeather;
        window.loadWeather = async function (location) {
            const result = await originalLoadWeather.call(this, location);
            const loadedSuccessfully =
                status && status.textContent.startsWith("Météo actualisée pour");
            const titleMatches =
                cityTitle && location && cityTitle.textContent === location.name;

            if (loadedSuccessfully && titleMatches) {
                currentCity = cleanCity(location);
                if (currentCity) storageWrite(KEYS.lastCity, JSON.stringify(currentCity));
                updateSaveButton();
            }
            return result;
        };
    }

    // L'événement expose l'unité réellement appliquée, sans dépendre du texte du bouton.
    window.addEventListener("weathernow:temperature-unit-change", event => {
        const unit = event.detail?.unit;
        if (unit === "C" || unit === "F") storageWrite(KEYS.unit, unit);
    });

    renderFavorites();
    updateSaveButton();

    const savedUnit = storageRead(KEYS.unit);
    if (savedUnit === "F" && unitButton &&
        unitButton.textContent.includes("°F")) {
        unitButton.click();
    }

    const savedLastCity = storageRead(KEYS.lastCity);
    if (savedLastCity) {
        try {
            const city = cleanCity(JSON.parse(savedLastCity));
            if (city && typeof window.loadWeather === "function") {
                window.loadWeather({ ...city, source: "Dernière ville" });
            }
        } catch (error) {
            console.warn("WeatherNow : dernière ville ignorée.", error);
            try { localStorage.removeItem(KEYS.lastCity); } catch (_) {}
        }
    }

    console.log("WeatherNow : favoris et préférences initialisés.");
})();
