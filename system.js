const form = document.querySelector(".search-form");
const cityInput = document.querySelector(".search-area");
const statusText = document.getElementById("status");
const temperatureText = document.getElementById("temperature");
const cityNameText = document.getElementById("city-name");
const updatedAtText = document.getElementById("updated-at");
const conditionText = document.getElementById("condition");

const weatherCodes = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Depositing rime fog",
  51: "Light drizzle",
  53: "Moderate drizzle",
  55: "Dense drizzle",
  56: "Freezing drizzle",
  57: "Heavy freezing drizzle",
  61: "Slight rain",
  63: "Moderate rain",
  65: "Heavy rain",
  66: "Freezing rain",
  67: "Heavy freezing rain",
  71: "Slight snow fall",
  73: "Moderate snow fall",
  75: "Heavy snow fall",
  77: "Snow grains",
  80: "Slight rain showers",
  81: "Moderate rain showers",
  82: "Violent rain showers",
  85: "Slight snow showers",
  86: "Heavy snow showers",
  95: "Thunderstorm",
  96: "Thunderstorm with slight hail",
  99: "Thunderstorm with heavy hail",
};

function formatDate(timeString, timeZone) {
  if (!timeString) {
    return new Date().toLocaleString();
  }

  const date = new Date(timeString);
  return date.toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone,
  });
}

function setIdleState(message) {
  statusText.textContent = message;
}

async function searchWeather(city) {
  const geocodeUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
  const geocodeResponse = await fetch(geocodeUrl);

  if (!geocodeResponse.ok) {
    throw new Error("Unable to look up the city.");
  }

  const geocodeData = await geocodeResponse.json();

  if (!geocodeData.results || geocodeData.results.length === 0) {
    throw new Error("City not found. Try a different spelling.");
  }

  const location = geocodeData.results[0];
  const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,weather_code&timezone=auto`;
  const weatherResponse = await fetch(weatherUrl);

  if (!weatherResponse.ok) {
    throw new Error("Unable to fetch weather data.");
  }

  const weatherData = await weatherResponse.json();
  return {
    location,
    weatherData,
  };
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const city = cityInput.value.trim();
  if (!city) {
    setIdleState("Type a city name first.");
    return;
  }

  statusText.textContent = "Searching...";
  temperatureText.textContent = "--";
  cityNameText.textContent = "Loading...";
  updatedAtText.textContent = "Please wait";
  conditionText.textContent = "--";

  try {
    const { location, weatherData } = await searchWeather(city);
    const current = weatherData.current;
    const condition = weatherCodes[current.weather_code] || "Unknown condition";

    temperatureText.textContent = Math.round(current.temperature_2m);
    cityNameText.textContent = `${location.name}${location.admin1 ? `, ${location.admin1}` : ""}${location.country ? `, ${location.country}` : ""}`;
    updatedAtText.textContent = `Updated ${formatDate(current.time, weatherData.timezone)}`;
    conditionText.textContent = condition;
    statusText.textContent = `Showing results for ${city}.`;
  } catch (error) {
    statusText.textContent = error.message;
    cityNameText.textContent = "No location selected";
    updatedAtText.textContent = "Waiting for a search";
    conditionText.textContent = "--";
    temperatureText.textContent = "--";
  }
});

setIdleState("Enter a city to begin.");
