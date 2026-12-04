# 🌦️ WeatherNow – Tableau de bord météo mondial

**WeatherNow** est une application web moderne et responsive qui permet de consulter les conditions météorologiques et les informations géographiques des villes, territoires et localités du monde entier.

Ce projet est développé dans le cadre du programme de stage en développement web **SkillMe**.

## 🌍 Fonctionnalités principales

### Météo
- Recherche de villes et de localités partout dans le monde.
- Affichage des conditions météorologiques actuelles.
- Température, humidité et vitesse du vent.
- Prévisions météorologiques sur 7 jours.
- Prévisions détaillées heure par heure sur 24 heures.
- Conversion des températures entre Celsius (°C) et Fahrenheit (°F).
- Informations météorologiques avancées : température ressentie, indice UV, pression atmosphérique, visibilité, lever et coucher du soleil.

### Géographie
- Fiche géographique des localités.
- Affichage du pays, du drapeau et du continent.
- Informations sur la population, la superficie, la monnaie et les langues.
- Affichage des coordonnées géographiques : latitude et longitude.
- Carte géographique interactive.
- Exploration des localités et radar météorologique.

### Expérience utilisateur
- Interface moderne avec un design bleu nuit.
- Affichage responsive sur ordinateur, tablette et téléphone.
- Recherche avec validation des champs.
- Bouton de géolocalisation.

## 🛠️ Technologies utilisées

- HTML5
- CSS3
- JavaScript
- Open-Meteo API
- OpenStreetMap
- Leaflet.js
- RainViewer
- Wikidata

## 🌡️ Fonctionnalités JavaScript – Semaine 2

Cette étape du projet met notamment en œuvre :

- Un objet `sampleWeather` contenant des données météo actuelles et des prévisions sur 7 jours.
- Une fonction `renderCurrent(data)` pour afficher la météo actuelle.
- Une fonction `renderForecast(days)` pour générer les prévisions.
- Une fonction `getWeatherEmoji(condition)` pour associer une icône aux conditions météorologiques.
- La conversion des températures entre Celsius et Fahrenheit.
- La validation du formulaire de recherche avec JavaScript.
- La génération dynamique des cartes de prévisions.

## 📁 Structure du projet

```text
WEATHERNOW/
│
├── index.html
├── style.css
├── script.js
├── advanced-weather.js
├── README.md
└── captures/
```

## 🚀 Comment lancer le projet ?

1. Téléchargez ou clonez le dépôt GitHub.
2. Ouvrez le dossier `WEATHERNOW`.
3. Lancez le fichier `index.html` dans un navigateur web.
4. Recherchez une ville, par exemple Kinshasa, Paris ou Tokyo.
5. Consultez les informations météo et géographiques.

Une connexion Internet est nécessaire pour récupérer les données des services externes et afficher les cartes.

## 🧪 Tests réalisés

- Recherche de Paris.
- Recherche de Kinshasa.
- Affichage des données météorologiques.
- Conversion Celsius / Fahrenheit.
- Affichage des prévisions horaires.
- Affichage des prévisions sur 7 jours.
- Affichage de la fiche géographique.
- Exploration de la carte interactive.
- Validation de la recherche vide.

## 👨‍💻 Auteur

**Atahora Bango Mignon**

Projet réalisé dans le cadre du programme de stage en développement web **SkillMe – Semaines 1 et 2**.

## 🔗 Dépôt GitHub

https://github.com/htmignonOfficiel/WeatherNow

---

*WeatherNow – Votre météo, partout dans le monde.* 🌍
