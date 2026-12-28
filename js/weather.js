/**
 * Live Kalamazoo Weather Service
 * Uses Open-Meteo API (No API key needed, highly reliable, CORS friendly)
 * Target Coordinates: WMU Parkview Campus / Kalamazoo (42.2576° N, 85.6433° W)
 */

class WeatherService {
  constructor(options = {}) {
    this.lat = options.lat || 42.2576;
    this.lon = options.lon || -85.6433;
    this.refreshIntervalMinutes = options.refreshIntervalMinutes || 15;
    this.tempElement = document.getElementById('weatherTemp');
    this.descElement = document.getElementById('weatherDesc');
    this.iconElement = document.getElementById('weatherIcon');
    this.cachedData = null;
    this.timer = null;
  }

  init() {
    this.fetchWeather();
    this.timer = setInterval(() => this.fetchWeather(), this.refreshIntervalMinutes * 60 * 1000);
  }

  async fetchWeather() {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${this.lat}&longitude=${this.lon}&current_weather=true&temperature_unit=fahrenheit&windspeed_unit=mph`;

    try {
      const response = await fetch(url, { cache: 'no-store' });
      if (!response.ok) throw new Error(`Weather HTTP error: ${response.status}`);
      const data = await response.json();
      
      if (data && data.current_weather) {
        this.cachedData = data.current_weather;
        this.render(data.current_weather);
      }
    } catch (err) {
      console.warn('Live weather fetch failed, utilizing cached or fallback weather:', err.message);
      if (this.cachedData) {
        this.render(this.cachedData);
      } else {
        // Sensible fallback for Kalamazoo
        this.render({ temperature: 72, weathercode: 1 });
      }
    }
  }

  getWeatherCondition(code) {
    // WMO Weather interpretation codes (WW)
    const codeMap = {
      0: { desc: 'Clear sky', icon: 'clear' },
      1: { desc: 'Mainly clear', icon: 'mostly-clear' },
      2: { desc: 'Partly cloudy', icon: 'partly-cloudy' },
      3: { desc: 'Overcast', icon: 'overcast' },
      45: { desc: 'Foggy', icon: 'fog' },
      48: { desc: 'Depositing rime fog', icon: 'fog' },
      51: { desc: 'Light drizzle', icon: 'drizzle' },
      53: { desc: 'Moderate drizzle', icon: 'drizzle' },
      55: { desc: 'Dense drizzle', icon: 'drizzle' },
      61: { desc: 'Slight rain', icon: 'rain' },
      63: { desc: 'Moderate rain', icon: 'rain' },
      65: { desc: 'Heavy rain', icon: 'rain' },
      71: { desc: 'Slight snow', icon: 'snow' },
      73: { desc: 'Moderate snow', icon: 'snow' },
      75: { desc: 'Heavy snow', icon: 'snow' },
      80: { desc: 'Rain showers', icon: 'rain' },
      81: { desc: 'Moderate showers', icon: 'rain' },
      82: { desc: 'Violent showers', icon: 'rain' },
      85: { desc: 'Snow showers', icon: 'snow' },
      86: { desc: 'Heavy snow showers', icon: 'snow' },
      95: { desc: 'Thunderstorm', icon: 'thunderstorm' },
      96: { desc: 'Thunderstorm with hail', icon: 'thunderstorm' },
      99: { desc: 'Severe thunderstorm', icon: 'thunderstorm' }
    };

    return codeMap[code] || { desc: 'Kalamazoo, MI', icon: '' };
  }

  render(current) {
    const temp = Math.round(current.temperature);
    const { desc, icon } = this.getWeatherCondition(current.weathercode);

    if (this.tempElement) this.tempElement.textContent = `${temp}°F`;
    if (this.descElement) this.descElement.textContent = desc;
    // The icon is a CSS mask, so it takes the header's text colour.
    if (this.iconElement) this.iconElement.className = icon ? 'weather-icon wx-' + icon : 'weather-icon';
  }
}

window.WeatherService = WeatherService;
