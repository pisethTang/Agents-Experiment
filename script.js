baseUrl = "http://localhost:3000"; // Default value

// Global variables

let map;
let currentMarker; // to keep track of the current marker
let mapInitialized = false; //this flag ensires initMap is only called once by the Google Map API loader

// Hanldes form submission
document.addEventListener("DOMContentLoaded", function () {
  const coordinateForm = document.getElementById("coordinateForm");
  if (coordinateForm) {
    coordinateForm.addEventListener("submit", (event) => {
      event.preventDefault(); // Prevent default form submission

      const latInput = document.getElementById("latitude");
      const longInput = document.getElementById("longitude");

      const lat = parseFloat(latInput.value);
      const long = parseFloat(longInput.value);

      // Basic validation
      if (
        isNaN(lat) ||
        isNaN(long) ||
        lat < -90 ||
        lat > 90 ||
        long < -180 ||
        long > 180
      ) {
        alert("Please enter valid latitude and longitude values.");
        return;
      }

      // Call initMap with the user's coordinates.
      // If the map is already initialized, just update the markr and center

      if (mapInitialized && map) {
        updateMapWithNewCoordinates(lat, long);
      } else {
        // If the map is not initialized, call initMap
        initMap(lat, long);
      }
    });
  }
});

async function initMap(
  initialLat = -35.01383333333333,
  initialLong = 138.56952777777778
) {
  // If the map is already initialized by the API callback, don't reinitialize it
  if (mapInitialized && map) {
    console.log(
      "Map is already initialized by API call back or form. Updating instead ..."
    );
    updateMapWithNewCoordinates(initialLat, initialLong);
    return;
  }
  // Import the Map library
  const { Map } = await google.maps.importLibrary("maps");
  // From 1st iteration.
  // const lat = -35.01383333333333;
  // const long = 138.56952777777778;
  map = new Map(document.getElementById("map"), {
    center: { lat: initialLat, lng: initialLong },
    zoom: 8,
    mapId: "DEMO_MAP_ID",
  });

  // Set the mapInitialized flag to true once map is initialized
  mapInitialized = true;

  // Next, we will add markers with weather info
  currentMarker = await addWeatherMarkerToMap(map, initialLat, initialLong); // Adelaide/SA
}

// Function to update the map with new coordinates
async function updateMapWithNewCoordinates(lat, long) {
  if (map) {
    // Clear previous marker if it exists
    if (currentMarker) {
      currentMarker.setMap(null); // Remove the marker from the map
      currentMarker = null; // Clear the reference
    }

    // Center the map on the new coordinates
    map.setCenter({ lat: lat, lng: long });

    // Add a new marker with weather info for the new coordinates
    currentMarker = await addWeatherMarkerToMap(map, lat, long);
  } else {
    console.error("Map not initialized. Cannot update coordinates.");
  }
}

// fetch weather data from our server
async function addWeatherMarkerToMap(mapInstance, lat, lng) {
  let displayData = {
    temperature: "N/A",
    description: "Error",
    iconUri: "",
  };
  try {
    // Endpoint to our backend server
    const endpoint = `${baseUrl}/api/weather?lat=${lat}&lng=${lng}`;
    const data = await fetch(endpoint).then((res) => res.json());
    if (data === null) {
      throw new Error("Received null data from fetchWeatherData");
    }
    console.log("Fetched weather data:", data);

    // Extract Weather API response
    displayData = {
      temperature: data.temperature,
      description: data.description,
      iconUri: data.iconUri,
    };

    console.log("Display data prepared:", displayData);

    // 2. Create Widget Instance
    const widgetElement = document.createElement("weather-widget");
    widgetElement.weatherData = displayData; // Pass fetched data
 
    // 3. Create Advanced Marker with custom content
    const { AdvancedMarkerElement } = await google.maps.importLibrary("marker");
    const marker = new AdvancedMarkerElement({
      map: mapInstance,
      position: { lat, lng },
      content: widgetElement, // Here's where we use our custom widget
      title: `Weather at ${lat}, ${lng}`,
    });

    return marker; // Return the created marker
  } catch (error) {
    console.error(
      "Error in addWeatherMarkerToMap trying to fetch weather data or creating marker:",
      error
    );
    // If there's an error, create a marker with an error widget
    const { AdvancedMarkerElement } = await google.maps.importLibrary("marker");
    const errorWidgetElement = document.createElement("weather-widget");
    errorWidgetElement.weatherData = {
      temperature: "N/A",
      description: "Error loading weather",
      iconUri: "",
    };
    const errorMarker = new AdvancedMarkerElement({
      map: mapInstance,
      position: { lat, lng },
      content: errorWidgetElement,
      title: `Error at ${lat}, ${lng}`,
    });
    return errorMarker;
  }
}
