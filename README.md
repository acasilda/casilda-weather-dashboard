view my website- https://acasilda.github.io/casilda-weather-dashboard/
# SkyCast – Real-Time Weather Dashboard

A responsive weather dashboard built with HTML, CSS and asynchronous JavaScript. It fetches live weather information from the free Open-Meteo public REST API. No API key or backend is required.

## Features
- Search weather by city name.
- Fetch API with `async`/`await`.
- City lookup using the Open-Meteo Geocoding API.
- Current temperature, feels-like temperature, humidity, wind speed/direction and cloud cover.
- Today's high/low and a five-day forecast.
- Error handling for invalid cities, HTTP errors and network failures.
- Responsive desktop and mobile layout.
- Accessible form labels and live status announcements.

## Technologies
HTML5 · CSS3 · JavaScript (ES6+) · Fetch API · async/await · JSON · REST API

## Run locally
1. Download or clone this repository.
2. Open the project folder.
3. Open `index.html` in a modern browser.

You can also use the VS Code Live Server extension.

## Deploy with GitHub Pages
1. Create a new GitHub repository.
2. Upload `index.html`, `style.css`, `script.js` and `README.md` to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select the `main` branch and `/ (root)` folder, then save.
6. Wait for GitHub Pages to publish the site. Open the URL shown in the Pages section.

## API endpoints
- Geocoding: `https://geocoding-api.open-meteo.com/v1/search`
- Forecast: `https://api.open-meteo.com/v1/forecast`

Weather data is provided by [Open-Meteo](https://open-meteo.com/). Review its terms and attribution requirements before public or commercial use.

## Project structure
```text
weather-dashboard/
├── index.html
├── style.css
├── script.js
└── README.md
```
