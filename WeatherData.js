// a type for weather data containing only 3 fields : temperature, description, and iconUri 
class WeatherData {
    /**
     * @param {number|string} temperature
     * @param {string} description
     * @param {string} iconUri
     */
    constructor(temperature, description, iconUri) {
        this.temperature = temperature; // in Celsius
        this.description = description; // e.g., "Sunny", "Cloudy"
        this.iconUri = iconUri; // URL to weather icon image
    }


    // static method to create WeatherData from raw API response
    /**
     * @param {any} apiResponse
     * @returns {WeatherData}
     */
    static fromApiResponse(apiResponse) {
        if (!apiResponse || !apiResponse.temperature || !apiResponse.weatherCondition) {
            throw new Error("Invalid API response format");
        }
        const temperature = apiResponse.temperature.degrees;
        const description = apiResponse.weatherCondition.description.text;
        const iconUri = `${apiResponse.weatherCondition.iconBaseUri}.png`; // Assuming PNG format

        return new WeatherData(temperature, description, iconUri);
    }
}


export { WeatherData };
