/* ==========================================
   WEATHER NOW - METEO AVANCEE
   Créateur : Atahora Bango Mignon
========================================== */

(() => {
    "use strict";

    const originalFetch = window.fetch.bind(window);

    let latestRequestId = 0;
    let latestApparentTemperatureCelsius = null;
    let currentTemperatureUnit = "C";

    const elements = {
        feelsLike: document.getElementById("feels-like"),
        uvIndex: document.getElementById("uv-index"),
        uvDescription: document.getElementById("uv-description"),
        sunrise: document.getElementById("sunrise"),
        sunset: document.getElementById("sunset"),
        pressure: document.getElementById("pressure"),
        visibility: document.getElementById("visibility"),
        status: document.getElementById("advanced-weather-status")
    };

    function updateStatus(message) {
        if (elements.status) {
            elements.status.textContent = message;
        }
    }

    function displayValue(element, value, unit = "") {
        if (!element) return;

        if (value === null || value === undefined || !Number.isFinite(Number(value))) {
            element.textContent = "--";
            return;
        }

        element.textContent = `${value}${unit}`;
    }

    function renderFeelsLike() {
        if (!elements.feelsLike) return;

        if (
            latestApparentTemperatureCelsius === null ||
            !Number.isFinite(Number(latestApparentTemperatureCelsius))
        ) {
            elements.feelsLike.textContent = `-- °${currentTemperatureUnit}`;
            return;
        }

        const value = currentTemperatureUnit === "F"
            ? Math.round((Number(latestApparentTemperatureCelsius) * 9 / 5) + 32)
            : Math.round(Number(latestApparentTemperatureCelsius));

        elements.feelsLike.textContent = `${value} °${currentTemperatureUnit}`;
    }

    // Synchronisation avec le bouton °C / °F du tableau de bord principal.
    window.addEventListener("weathernow:temperature-unit-change", event => {
        const unit = event.detail?.unit;

        if (unit !== "C" && unit !== "F") return;

        currentTemperatureUnit = unit;
        renderFeelsLike();
    });

    function formatTime(value) {
        if (!value) return "--:--";

        const parts = String(value).split("T");

        return parts.length > 1
            ? parts[1].substring(0, 5)
            : "--:--";
    }

    function getUVDescription(value) {
        if (value === null || value === undefined) {
            return "Donnée indisponible";
        }

        if (value < 3) return "Faible";
        if (value < 6) return "Modéré";
        if (value < 8) return "Élevé";
        if (value < 11) return "Très élevé";

        return "Extrême";
    }

    function resetAdvancedWeather() {
        latestApparentTemperatureCelsius = null;
        renderFeelsLike();

        displayValue(elements.uvIndex, null);
        displayValue(elements.pressure, null);
        displayValue(elements.visibility, null);

        if (elements.sunrise) elements.sunrise.textContent = "--:--";
        if (elements.sunset) elements.sunset.textContent = "--:--";

        if (elements.uvDescription) {
            elements.uvDescription.textContent = "Rayonnement solaire";
        }
    }

    async function loadAdvancedWeather(latitude, longitude) {
        const requestId = ++latestRequestId;

        resetAdvancedWeather();

        updateStatus("Actualisation des détails météorologiques...");

        const params = new URLSearchParams({
            latitude: latitude,
            longitude: longitude,
            current: "apparent_temperature,uv_index,pressure_msl,visibility",
            daily: "sunrise,sunset",
            timezone: "auto",
            forecast_days: "1"
        });

        try {
            const response = await originalFetch(
                `https://api.open-meteo.com/v1/forecast?${params.toString()}`
            );

            if (!response.ok) {
                throw new Error("Impossible de récupérer les données météo.");
            }

            const data = await response.json();

            // Évite qu'une ancienne recherche remplace les données récentes.
            if (requestId !== latestRequestId) return;

            const current = data.current || {};
            const daily = data.daily || {};

            latestApparentTemperatureCelsius =
                current.apparent_temperature ?? null;
            renderFeelsLike();

            displayValue(
                elements.uvIndex,
                current.uv_index
            );

            if (elements.uvDescription) {
                elements.uvDescription.textContent =
                    getUVDescription(current.uv_index);
            }

            displayValue(
                elements.pressure,
                current.pressure_msl,
                " hPa"
            );

            if (
                current.visibility !== undefined &&
                current.visibility !== null
            ) {
                displayValue(
                    elements.visibility,
                    (current.visibility / 1000).toFixed(1),
                    " km"
                );
            } else {
                displayValue(elements.visibility, null);
            }

            const sunrise = daily.sunrise?.[0];
            const sunset = daily.sunset?.[0];

            if (elements.sunrise) {
                elements.sunrise.textContent = formatTime(sunrise);
            }

            if (elements.sunset) {
                elements.sunset.textContent = formatTime(sunset);
            }

            updateStatus(
                `Données avancées actualisées · Fuseau horaire : ${data.timezone || "local"}`
            );

        } catch (error) {
            if (requestId !== latestRequestId) return;

            console.error("Erreur météo avancée :", error);

            updateStatus(
                "Impossible de charger les détails avancés. Vérifiez votre connexion Internet."
            );
        }
    }

    /*
       Interception des requêtes météo principales.
       Le module récupère les coordonnées déjà utilisées
       par script.js, sans modifier ses fonctions.
    */

    window.fetch = async function (...args) {
        const response = await originalFetch(...args);

        try {
            const request = args[0];

            const requestUrl =
                typeof request === "string"
                    ? request
                    : request instanceof URL
                        ? request.href
                        : request.url;

            const url = new URL(requestUrl, window.location.href);

            if (
                url.hostname === "api.open-meteo.com" &&
                url.pathname.includes("/v1/forecast") &&
                url.searchParams.has("latitude") &&
                url.searchParams.has("longitude")
            ) {
                const latitude = Number(url.searchParams.get("latitude"));
                const longitude = Number(url.searchParams.get("longitude"));

                if (
                    Number.isFinite(latitude) &&
                    Number.isFinite(longitude)
                ) {
                    loadAdvancedWeather(latitude, longitude);
                }
            }

        } catch (error) {
            console.error(
                "Erreur de détection des coordonnées :",
                error
            );
        }

        return response;
    };

    // Style de la nouvelle section.
    const style = document.createElement("style");

    style.textContent = `
        .advanced-weather-section {
            margin: 45px 0;
        }

        .advanced-weather-grid {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 18px;
            margin-top: 25px;
        }

        .advanced-weather-card {
            display: flex;
            align-items: center;
            gap: 17px;
            min-height: 125px;
            padding: 22px;
            border: 1px solid rgba(255,255,255,0.10);
            border-radius: 18px;
            background: rgba(255,255,255,0.055);
            backdrop-filter: blur(12px);
            transition: transform 0.25s ease, background 0.25s ease;
        }

        .advanced-weather-card:hover {
            transform: translateY(-4px);
            background: rgba(255,255,255,0.10);
        }

        .advanced-icon {
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
            width: 55px;
            height: 55px;
            border-radius: 15px;
            background: rgba(255,255,255,0.09);
            font-size: 27px;
        }

        .advanced-weather-card p {
            margin: 0 0 8px;
            font-size: 13px;
            opacity: 0.78;
        }

        .advanced-weather-card h3 {
            margin: 0 0 6px;
            font-size: 25px;
            font-weight: 700;
        }

        .advanced-weather-card span {
            font-size: 11px;
            opacity: 0.65;
        }

        .advanced-weather-status {
            margin-top: 16px;
            font-size: 12px;
            opacity: 0.7;
        }

        @media (max-width: 900px) {
            .advanced-weather-grid {
                grid-template-columns: repeat(2, minmax(0, 1fr));
            }
        }

        @media (max-width: 520px) {
            .advanced-weather-grid {
                grid-template-columns: 1fr;
                gap: 12px;
            }

            .advanced-weather-card {
                min-height: 105px;
                padding: 17px;
            }

            .advanced-weather-card h3 {
                font-size: 22px;
            }
        }
    `;

    document.head.appendChild(style);

})();
