const form = document.querySelector("#search-form");
const cityInput = document.querySelector("#city-input");
const searchButton = document.querySelector("#search-button");
const statusBox = document.querySelector("#status");
const weatherContent = document.querySelector("#weather-content");
const $ = (selector) => document.querySelector(selector);

const weatherCodes = {
  0:["Clear sky","☀️"],1:["Mainly clear","🌤️"],2:["Partly cloudy","⛅"],3:["Overcast","☁️"],
  45:["Fog","🌫️"],48:["Depositing rime fog","🌫️"],51:["Light drizzle","🌦️"],53:["Moderate drizzle","🌦️"],
  55:["Dense drizzle","🌧️"],56:["Light freezing drizzle","🌧️"],57:["Dense freezing drizzle","🌧️"],
  61:["Slight rain","🌦️"],63:["Moderate rain","🌧️"],65:["Heavy rain","🌧️"],66:["Light freezing rain","🌧️"],
  67:["Heavy freezing rain","🌧️"],71:["Slight snowfall","🌨️"],73:["Moderate snowfall","🌨️"],
  75:["Heavy snowfall","❄️"],77:["Snow grains","🌨️"],80:["Slight rain showers","🌦️"],
  81:["Moderate rain showers","🌧️"],82:["Violent rain showers","⛈️"],85:["Slight snow showers","🌨️"],
  86:["Heavy snow showers","❄️"],95:["Thunderstorm","⛈️"],96:["Thunderstorm with hail","⛈️"],
  99:["Thunderstorm with heavy hail","⛈️"]
};

function getWeatherDescription(code) {
  return weatherCodes[code] || ["Weather conditions unavailable","🌡️"];
}
function showStatus(message, isError=false) {
  statusBox.textContent = message;
  statusBox.classList.toggle("error", isError);
}
function formatDay(dateString,index) {
  return index===0 ? "Today" : new Intl.DateTimeFormat("en",{weekday:"long"}).format(new Date(`${dateString}T12:00:00`));
}
function formatLocalTime(isoString,timezone) {
  try {
    return new Intl.DateTimeFormat("en",{weekday:"long",hour:"numeric",minute:"2-digit",timeZone:timezone}).format(new Date(isoString));
  } catch { return "Local time unavailable"; }
}
async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`The weather service returned an error (${response.status}). Please try again.`);
  return response.json();
}
async function getCityCoordinates(city) {
  const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
  url.search = new URLSearchParams({name:city,count:"1",language:"en",format:"json"});
  const data = await fetchJson(url);
  if (!data.results || data.results.length===0) throw new Error(`We couldn't find "${city}". Check the spelling and try another city.`);
  return data.results[0];
}
async function getWeather(latitude,longitude) {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.search = new URLSearchParams({
    latitude,longitude,
    current:"temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m",
    daily:"weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
    timezone:"auto",forecast_days:"5",temperature_unit:"celsius",wind_speed_unit:"kmh"
  });
  return fetchJson(url);
}
function renderForecast(daily) {
  const list = $("#forecast-list");
  list.replaceChildren();
  daily.time.forEach((date,index)=>{
    const [description,icon]=getWeatherDescription(daily.weather_code[index]);
    const row=document.createElement("div"); row.className="forecast-row";
    const day=document.createElement("span"); day.className="forecast-day"; day.textContent=formatDay(date,index);
    const condition=document.createElement("span"); condition.className="forecast-condition"; condition.textContent=`${icon} ${description}`;
    const temps=document.createElement("span"); temps.className="forecast-temps";
    temps.textContent=`${Math.round(daily.temperature_2m_max[index])}°`;
    const low=document.createElement("span"); low.textContent=`${Math.round(daily.temperature_2m_min[index])}°`; temps.append(low);
    const rain=document.createElement("span"); rain.className="forecast-rain";
    const chance=daily.precipitation_probability_max?.[index]; rain.textContent=chance==null?"—":`☂ ${chance}%`;
    row.append(day,condition,temps,rain); list.append(row);
  });
}
function renderWeather(place,data) {
  const current=data.current, daily=data.daily;
  const [description,icon]=getWeatherDescription(current.weather_code);
  const location=[place.name,place.admin1,place.country].filter(Boolean).filter((part,index,arr)=>arr.indexOf(part)===index).join(", ");
  $("#location-name").textContent=location;
  $("#local-time").textContent=formatLocalTime(current.time,data.timezone);
  $("#weather-tag").textContent=description; $("#weather-icon").textContent=icon;
  $("#temperature").textContent=Math.round(current.temperature_2m);
  $("#condition").textContent=description;
  $("#feels-like").textContent=`${Math.round(current.apparent_temperature)}°C`;
  $("#high").textContent=`${Math.round(daily.temperature_2m_max[0])}°`;
  $("#low").textContent=`${Math.round(daily.temperature_2m_min[0])}°`;
  $("#humidity").textContent=`${current.relative_humidity_2m}%`;
  $("#wind").textContent=`${Math.round(current.wind_speed_10m)} km/h`;
  $("#wind-direction").textContent=`Direction ${Math.round(current.wind_direction_10m)}°`;
  $("#feels-metric").textContent=`${Math.round(current.apparent_temperature)}°C`;
  $("#cloud").textContent=`${current.cloud_cover}%`;
  renderForecast(daily);
  weatherContent.hidden=false;
}
async function searchWeather(city) {
  if (!city.trim()) { showStatus("Please enter a city name.",true); return; }
  searchButton.disabled=true; searchButton.textContent="Loading…";
  weatherContent.hidden=true; showStatus(`Finding weather for ${city.trim()}…`);
  try {
    const place=await getCityCoordinates(city.trim());
    showStatus(`Getting live weather for ${place.name}…`);
    const weather=await getWeather(place.latitude,place.longitude);
    if (!weather.current || !weather.daily) throw new Error("Weather data is incomplete. Please try again.");
    renderWeather(place,weather);
    showStatus(`Weather updated successfully for ${place.name}.`);
  } catch(error) {
    console.error("Weather dashboard error:",error);
    showStatus(error.message || "Something went wrong. Check your internet connection and try again.",true);
  } finally {
    searchButton.disabled=false;
    searchButton.innerHTML='Search <span aria-hidden="true">→</span>';
  }
}
form.addEventListener("submit",event=>{
  event.preventDefault();
  searchWeather(cityInput.value);
});

// Show a sample city when the dashboard first opens.
searchWeather("Chennai");
