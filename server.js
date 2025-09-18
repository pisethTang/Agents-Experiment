import dotenv from "dotenv";
import http from "http";
import url from "url";
import { WeatherData } from "./WeatherData.js";
dotenv.config();

//
// import WeatherData from "./WeatherData.js";
const weatherApiKey = process.env.WEATHER_API_KEY;

// Helper to fetch weather data from Google Weather API
export async function fetchWeatherData(lat, lng) {
  const weatherApiUrl = `https://weather.googleapis.com/v1/currentConditions:lookup?key=${weatherApiKey}&location.latitude=${lat}&location.longitude=${lng}`;
  console.log("Fetching weather data from URL:", weatherApiUrl);
  try {
    const response = await fetch(weatherApiUrl);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    const parsedData = WeatherData.fromApiResponse(data);
    console.log("Parsed weather data:", parsedData);
    return parsedData;
  } catch (error) {
    console.log("Uh oh");
    console.error("Error fetching weather data:", error);
    return null;
  }
}

// Fetch 7-day forecast
export async function fetchWeeklyForecast(lat, lng, days = 7) {
  const base = "https://weather.googleapis.com/v1/forecast/days:lookup";
  const forecastUrl = `${base}?key=${weatherApiKey}&location.latitude=${lat}&location.longitude=${lng}&days=${days}&pageSize=${days}`;
  console.log("Fetching weekly forecast from URL:", forecastUrl);
  try {
    const response = await fetch(forecastUrl);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    // Return raw API data for now; we can normalize later
    return data;
  } catch (error) {
    console.error("Error fetching weekly forecast:", error);
    return null;
  }
}

const server = http.createServer(async (req, res) => {
  // Add CORS headers for every response
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  // Handle preflight OPTIONS request
  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  const parsedUrl = url.parse(req.url, true);
  console.log("Received request for:", parsedUrl);
  if (parsedUrl.pathname === "/api/weather") {
    const lat = parsedUrl.query.lat;
    const lng = parsedUrl.query.lng;
    if (!lat || !lng) {
      res.writeHead(400, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Missing lat or lng query parameters" }));
      return;
    }
    const weatherData = await fetchWeatherData(lat, lng);
    if (weatherData) {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(weatherData));
    } else {
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Failed to fetch weather data" }));
    }
  } else if (parsedUrl.pathname === "/api/forecast") {
    const lat = parsedUrl.query.lat;
    const lng = parsedUrl.query.lng;
    const days = Math.min(parseInt(parsedUrl.query.days || "7", 10), 7);
    if (!lat || !lng) {
      res.writeHead(400, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Missing lat or lng query parameters" }));
      return;
    }
    const forecast = await fetchWeeklyForecast(lat, lng, days);
    if (forecast) {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(forecast));
    } else {
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Failed to fetch forecast data" }));
    }
  } else {
    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Not found" }));
  }
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}/`);
});
