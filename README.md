# 🌦️ WeatherNow — Tableau de bord météo mondial

WeatherNow est une application web responsive qui permet de rechercher une ville ou une localité, consulter la météo actuelle et explorer les prévisions météorologiques et des informations géographiques.

**Projet réalisé dans le cadre du stage de développement web SkillMe — semaines 1 à 4.**

## 🚀 Application et dépôt

- **Application en ligne :** https://htmignonofficiel.github.io/WeatherNow/
- **Dépôt GitHub :** https://github.com/htmignonOfficiel/WeatherNow

> Si le lien public ne s'ouvre pas encore, activez GitHub Pages dans **Settings → Pages → Build and deployment → Source: GitHub Actions**. Le workflow du dépôt publiera ensuite le site.

## ✨ Fonctionnalités

### Météo en direct — Open-Meteo
- Recherche de villes et localités dans le monde entier.
- Géocodage du nom de ville vers ses coordonnées géographiques.
- Météo actuelle : température, code météo, humidité et vent.
- Prévisions sur 7 jours et prévisions horaires sur 24 heures.
- Conversion Celsius / Fahrenheit.
- Messages de chargement, de recherche infructueuse et d'erreur réseau.
- Géolocalisation du navigateur.

### Villes favorites et préférences
- Enregistrer une ville avec ses coordonnées.
- Charger une ville favorite en un clic, sans nouvelle recherche.
- Supprimer une ville des favoris.
- Empêcher les doublons.
- Mémoriser les favoris, la dernière ville et l'unité °C/°F avec `localStorage`.
- Restaurer les préférences lors d'une nouvelle visite.

### Exploration et informations géographiques
- Carte interactive Leaflet avec couches satellite et routière.
- Radar de précipitations RainViewer.
- Fiche géographique : pays, drapeau, coordonnées, population, superficie, monnaie, langues, continent et fuseau horaire lorsque les sources disposent de ces données.
- Photographies de lieux via Wikimedia Commons lorsque disponibles.
- Informations météo avancées : ressenti, UV, pression, visibilité, lever et coucher du soleil.

### Responsive et accessibilité
- Mise en page adaptée aux ordinateurs, tablettes et petits écrans.
- Contrôles utilisables au clavier.
- Indicateurs de focus visibles.
- Libellés et messages d'état pour les technologies d'assistance.
- Respect de la préférence de réduction des animations définie par le système.

## 🧰 Technologies et sources

- HTML5, CSS3 et JavaScript natif (sans framework).
- [Open-Meteo](https://open-meteo.com/) — géocodage et prévisions météo.
- [OpenStreetMap / Nominatim](https://www.openstreetmap.org/) — données géographiques.
- [Leaflet](https://leafletjs.com/) — carte interactive.
- [Esri](https://www.esri.com/) — fonds cartographiques.
- [RainViewer](https://www.rainviewer.com/) — radar météo.
- [Wikidata](https://www.wikidata.org/) — informations pays et localités.
- [Wikimedia Commons](https://commons.wikimedia.org/) — photographies.

Aucune clé API météo n'est requise. Une connexion Internet est nécessaire pour charger les données externes, les images et les tuiles de carte. Les services tiers peuvent être momentanément indisponibles et certaines données géographiques peuvent manquer.

## 📂 Structure

```text
WeatherNow/
├── index.html
├── style.css
├── script.js
├── advanced-weather.js
├── week4.js
├── README.md
└── .github/
    └── workflows/
        └── deploy.yml
```

## ▶️ Lancer localement

1. Cloner le dépôt :
   ```bash
   git clone https://github.com/htmignonOfficiel/WeatherNow.git
   ```
2. Ouvrir le dossier dans Visual Studio Code.
3. Lancer `index.html` avec l'extension Live Server (recommandé) ou depuis un serveur HTTP local.
4. Rechercher par exemple Kinshasa, Gbadolite, Paris ou Tokyo.
5. Ajouter une ville aux favoris et actualiser la page pour vérifier la persistance.

## 🧪 Vérifications à effectuer avant la présentation

- Rechercher deux ou trois villes réelles.
- Rechercher un nom inexistant et vérifier le message de résultat introuvable.
- Tester la conversion °C / °F.
- Enregistrer une ville, actualiser la page, puis la charger depuis ses favoris.
- Supprimer un favori et vérifier qu'il ne revient pas après actualisation.
- Choisir °F, actualiser la page et vérifier que l'unité est conservée.
- Tester l'affichage sur une largeur mobile de 375 px et la navigation au clavier.
- Couper temporairement Internet pour vérifier le message d'erreur réseau.

## 👨‍💻 Auteur

**Moise ATAHORA (Atahora Bango Mignon)**

Projet pédagogique réalisé dans le cadre du programme de stage SkillMe — développement web.

## 📜 Licence et attribution

Les données et services externes restent soumis à leurs conditions d'utilisation et exigences d'attribution respectives. OpenStreetMap, Esri, RainViewer, Open-Meteo, Wikimedia Commons et Wikidata sont des services/sources distincts.
