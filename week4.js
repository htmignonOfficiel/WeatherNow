/* ==========================================
   WEATHER NOW — SKILLME SEMAINE 4
   Favoris, mémorisation et accessibilité
========================================== */
(() => {
    "use strict";

    const STORAGE_KEYS = {
        favorites: "weathernow:favorites:v1",
        lastCity: "weathernow:last-city:v1",
        unit: "weathernow:temperature-unit:v1"
    };

    const cityName = document.getElementById("city-name");
    const searchInput = document.getElementById("city-search");
    const saveButton = document.getElementById("save-city-button");
    const favoritesContainer = document.getElementById("saved-cities-list");
    const favoritesStatus = document.getElementById("saved-cities-status");
    const unitButton = document.getElementById("temperature-unit-toggle");

    let favorites = readFavorites();
    let currentLocation = null;

    function readStorage(key, fallback = null) {
        try {
            const value = localStorage.getItem(key);
            return value === null ? fallback : value;
        } catch (error) {
            console.warn("WeatherNow : stockage local indisponible.", error);
            return fallback;
        }
    }

    function writeStorage(key, value) {
        try {
            localStorage.setItem(key, value);
            return true;
        } catch (error) {
            console.warn("WeatherNow : impossible de sauvegarder les données.", error);
            if (favoritesStatus) {
                favoritesStatus.textContent =
                    "Le navigateur ne permet pas de sauvegarder les préférences.";
            }
            return false;
        }
    }

    function readFavorites() {
        try {
            const raw = localStorage.getItem(STORAGE_KEYS.favorites);
            const parsed = raw ? JSON.parse(raw) : [];
            if (!Array.isArray(parsed)) return [];
            return parsed.filter(item =>
                item &&
                typeof item.name === "string" &&
                Number.isFinite(Number(item.latitude)) &&
                Number.isFinite(Number(item.longitude))
            ).map(item => ({
                name: item.name,
                country: item.country || "",
                admin1: item.admin1 || "",
                admin2: item.admin2 || "",
                admin3: item.admin3 || "",
                latitude: Number(item.latitude),
                longitude: Number(item.longitude),
                country_code: item.country_code || "",
                source: "Ville favorite"
            }));
        } catch (error) {
            console.warn("WeatherNow : favoris illisibles, réinitialisation.", error);
            return [];
        }
    }

    function persistFavorites() {
        writeStorage(STORAGE_KEYS.favorites, JSON.stringify(favorites));
    }

    function cityKey(city) {
        return [
            String(city.name || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim(),
            Number(city.latitude).toFixed(3),
            Number(city.longitude).toFixed(3)
        ].join("|");
    }

    function getCurrentCity() {
        if (!currentLocation) return null;
        return {
            name: currentLocation.name,
            country: currentLocation.country || "",
            country_code: currentLocation.country_code || "",
            admin1: currentLocation.admin1 || "",
            admin2: currentLocation.admin2 || "",
            admin3: currentLocation.admin3 || "",
            latitude: Number(currentLocation.latitude),
            longitude: Number(currentLocation.longitude),
            source: "WeatherNow"
        };
    }

    function updateSaveButton() {
        if (!saveButton) return;
        const city = getCurrentCity();
        const alreadySaved = city && favorites.some(item => cityKey(item) === cityKey(city));
        saveButton.disabled = !city;
        saveButton.textContent = alreadySaved ? "★ Ville enregistrée" : "☆ Enregistrer cette ville";
        saveButton.setAttribute("aria-pressed", alreadySaved ? "true" : "false");
    }

    function renderFavorites() {
        if (!favoritesContainer) return;
        favoritesContainer.replaceChildren();

        if (favorites.length === 0) {
            const empty = document.createElement("p");
            empty.className = "saved-cities-empty";
            empty.textContent = "Aucune ville enregistrée. Recherchez une ville puis ajoutez-la à vos favoris.";
            favoritesContainer.appendChild(empty);
            return;
        }

        favorites.forEach((city, index) => {
            const chip = document.createElement("div");
            chip.className = "saved-city-chip";

            const loadButton = document.createElement("button");
            loadButton.type = "button";
            loadButton.className = "saved-city-load";
            loadButton.textContent = city.country ? city.name + " · " + city.country : city.name;
            loadButton.setAttribute("aria-label", "Afficher la météo de " + city.name);
            loadButton.addEventListener("click", async () => {
                if (typeof window.loadWeather !== "function") return;
                if (searchInput) searchInput.value = city.name;
                if (favoritesStatus) favoritesStatus.textContent = "Chargement de " + city.name + "…";
                await window.loadWeather({ ...city, source: "Ville favorite" });
            });

            const removeButton = document.createElement("button");
            removeButton.type = "button";
            removeButton.className = "saved-city-remove";
            removeButton.textContent = "×";
            removeButton.setAttribute("aria-label", "Supprimer " + city.name + " des favoris");
            removeButton.title = "Supprimer " + city.name;
            removeButton.addEventListener("click", () => {
                favorites.splice(index, 1);
                persistFavorites();
                renderFavorites();
                updateSaveButton();
                if (favoritesStatus) favoritesStatus.textContent = city.name + " a été retirée des favoris.";
            });

            chip.append(loadButton, removeButton);
            favoritesContainer.appendChild(chip);
        });
    }

    function saveCurrentCity() {
        const city = getCurrentCity();
        if (!city) {
            if (favoritesStatus) favoritesStatus.textContent = "Attendez le chargement d'une ville avant de l'enregistrer.";
            return;
        }

        if (favorites.some(item => cityKey(item) === cityKey(city))) {
            if (favoritesStatus) favoritesStatus.textContent = city.name + " est déjà dans vos favoris.";
            updateSaveButton();
            return;
        }

        favorites.push(city);
        persistFavorites();
        renderFavorites();
        updateSaveButton();
        if (favoritesStatus) favoritesStatus.textContent = city.name + " a été ajoutée à vos villes favorites.";
    }

    if (saveButton) saveButton.addEventListener("click", saveCurrentCity);

    // Intercepte le chargement central pour mémoriser la dernière ville réellement affichée.
    if (typeof window.loadWeather === "function") {
        const originalLoadWeather = window.loadWeather;
        window.loadWeather = async function (location) {
            const result = await originalLoadWeather.call(this, location);
            if (location && location.name && cityName && cityName.textContent === location.name) {
                currentLocation = {
                    name: location.name,
                    country: location.country || "",
                    country_code: location.country_code || "",
                    admin1: location.admin1 || "",
                    admin2: location.admin2 || "",
                    admin3: location.admin3 || "",
                    latitude: Number(location.latitude),
                    longitude: Number(location.longitude),
                    source: location.source || "WeatherNow"
                };
                writeStorage(STORAGE_KEYS.lastCity, JSON.stringify(currentLocation));
                updateSaveButton();
            }
            return result;
        };
    }

    // Mémorise l'unité à chaque clic sur le bouton °C / °F.
    if (unitButton) {
        unitButton.addEventListener("click", () => {
            const nextUnit = unitButton.textContent.includes("°C") ? "F" : "C";
            writeStorage(STORAGE_KEYS.unit, nextUnit);
        });
    }

    renderFavorites();
    updateSaveButton();

    // Restaure l'unité enregistrée (le bouton est la seule API publique disponible).
    const savedUnit = readStorage(STORAGE_KEYS.unit, "C");
    if (savedUnit === "F" && unitButton) {
        unitButton.click();
    }

    // Restaure la dernière ville avec ses coordonnées sans refaire le géocodage.
    const savedLastCity = readStorage(STORAGE_KEYS.lastCity);
    if (savedLastCity) {
        try {
            const city = JSON.parse(savedLastCity);
            if (
                city &&
                typeof city.name === "string" &&
                Number.isFinite(Number(city.latitude)) &&
                Number.isFinite(Number(city.longitude)) &&
                typeof window.loadWeather === "function"
            ) {
                window.loadWeather({
                    ...city,
                    latitude: Number(city.latitude),
                    longitude: Number(city.longitude),
                    source: "Dernière ville"
                });
            }
        } catch (error) {
            console.warn("WeatherNow : dernière ville ignorée.", error);
            try { localStorage.removeItem(STORAGE_KEYS.lastCity); } catch (_) {}
        }
    }

    console.log("WeatherNow : favoris et préférences initialisés.");
})();
