class WeatherWidget extends HTMLElement {
    constructor(){
        super();
        this.attachShadow({mode: 'open'}); // Use Shadow DOM for encapsulation 
        this.shadowRoot.innerHTML= `
        <style>
            /*Basic styles for the widget*/
            .widget {display: grid; grid-template-areas: "icon temp" "icon desc";
            grid-template-columns: auto 1fr; align-items: center; gap: 5px; padding: 5px; background: white; border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.15); width: 100px; height: 50px; box-sizing: border-box;}

            .widget:after {content: ''; position: absolute; bottom: -4px; left: 50%;
            transform: translateX(-50%); border-left: 5px solid transparent; border-right: solid transparent; border-top: 5px solid white;}
            #weather-icon {grid-area: icon; width: 30px; height: 30px;}
            #temperature {grid-area: temp; font-size: 1.2em; font-weight: bold; justify-self: center;}
            #description {grid-area: desc; font-size: 0.8em; color: #555; justify-self: center; margin: 0;}
        </style>
        
        <div class="widget">
            <img id="weather-icon" src="" alt="Weather">
            <span id="temperature"></span>
            <p id="description"></p>
        </div>
        `;
    }

    // called when the data is set on the element
    /**
     * @param {{ iconUri: string; temperature: any; description: string; }} data
     */
    set weatherData(data){
        if (!data) return;
        this.shadowRoot.getElementById("weather-icon").src = data.iconUri || '';
        this.shadowRoot.getElementById("temperature").textContent = data.temperature ? `${data.temperature}°C`: 'N/A';
        this.shadowRoot.getElementById("description").textContent = data.description || '';
    }    
}

customElements.define('weather-widget', WeatherWidget);