// API URLs
const WEATHER_API =
    "https://api.open-meteo.com/v1/forecast";

const GEOCODING_API =
    "https://geocoding-api.open-meteo.com/v1/search";


const cityInput =
    document.getElementById("cityInput");

const searchBtn =
    document.getElementById("searchBtn");

const locationBtn =
    document.getElementById("locationBtn");

const loading =
    document.getElementById("loading");

const errorMessage =
    document.getElementById("errorMessage");

const errorText =
    document.getElementById("errorText");

const weatherContent =
    document.getElementById("weatherContent");

const forecastContainer =
    document.getElementById("forecastContainer");


document.addEventListener("DOMContentLoaded", () => {

    updateDate();

    // Default city
    getWeatherByCity("Kolkata");

});


function updateDate() {

    const dateElement =
        document.getElementById("currentDate");

    const now = new Date();

    const options = {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    };

    dateElement.textContent =
        now.toLocaleDateString(
            "en-US",
            options
        );
}


searchBtn.addEventListener(
    "click",
    searchWeather
);


cityInput.addEventListener(
    "keydown",
    (event) => {

        if (event.key === "Enter") {
            searchWeather();
        }

    }
);


async function searchWeather() {

    const city =
        cityInput.value.trim();

    if (!city) {

        showError(
            "Please enter a city name."
        );

        return;
    }

    await getWeatherByCity(city);
}


async function getWeatherByCity(city) {

    showLoading();

    try {

        const response = await fetch(
            `${GEOCODING_API}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
        );


        if (!response.ok) {
            throw new Error(
                "Unable to search for this city."
            );
        }


        const data =
            await response.json();


        if (
            !data.results ||
            data.results.length === 0
        ) {

            throw new Error(
                "City not found. Please try another city."
            );

        }


        const location =
            data.results[0];


        await getWeather(
            location.latitude,
            location.longitude,
            location.name,
            location.country
        );


    } catch (error) {

        showError(error.message);

    }

}


async function getWeather(
    latitude,
    longitude,
    city,
    country
) {

    try {

        const url =
            `${WEATHER_API}?latitude=${latitude}` +
            `&longitude=${longitude}` +
            `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,weather_code,wind_speed_10m` +
            `&hourly=temperature_2m,precipitation_probability,uv_index` +
            `&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max,uv_index_max` +
            `&timezone=auto` +
            `&forecast_days=7`;


        const response =
            await fetch(url);


        if (!response.ok) {
            throw new Error(
                "Unable to get weather information."
            );
        }


        const data =
            await response.json();


        displayWeather(
            data,
            city,
            country
        );


    } catch (error) {

        showError(error.message);

    }

}


function displayWeather(
    data,
    city,
    country
) {

    hideLoading();

    weatherContent.classList.remove(
        "hidden"
    );

    errorMessage.classList.add(
        "hidden"
    );


    const current =
        data.current;


    const daily =
        data.daily;


    document.getElementById(
        "cityName"
    ).textContent = city;


    document.getElementById(
        "countryName"
    ).textContent = country;


    document.getElementById(
        "temperature"
    ).textContent =
        Math.round(current.temperature_2m);


    document.getElementById(
        "feelsLike"
    ).textContent =
        `${Math.round(current.apparent_temperature)}°C`;


    const weather =
        getWeatherInfo(
            current.weather_code
        );


    document.getElementById(
        "weatherEmoji"
    ).textContent =
        weather.icon;


    document.getElementById(
        "weatherDescription"
    ).textContent =
        weather.description;


    document.getElementById(
        "humidity"
    ).textContent =
        `${current.relative_humidity_2m}%`;


    document.getElementById(
        "windSpeed"
    ).textContent =
        `${Math.round(current.wind_speed_10m)} km/h`;


    document.getElementById(
        "rainChance"
    ).textContent =
        `${daily.precipitation_probability_max[0]}%`;


    document.getElementById(
        "uvIndex"
    ).textContent =
        daily.uv_index_max[0];


    document.getElementById(
        "sunrise"
    ).textContent =
        formatTime(
            daily.sunrise[0]
        );


    document.getElementById(
        "sunset"
    ).textContent =
        formatTime(
            daily.sunset[0]
        );


    updateLocalTime(
        data.timezone
    );


    displayForecast(
        daily
    );


    updateBackground(
        current.weather_code,
        current.is_day
    );

}


function displayForecast(daily) {

    forecastContainer.innerHTML = "";


    for (
        let i = 0;
        i < daily.time.length;
        i++
    ) {

        const date =
            new Date(
                `${daily.time[i]}T12:00:00`
            );


        const weather =
            getWeatherInfo(
                daily.weather_code[i]
            );


        const day =
            i === 0
                ? "Today"
                : date.toLocaleDateString(
                    "en-US",
                    {
                        weekday: "short"
                    }
                );


        const high =
            Math.round(
                daily.temperature_2m_max[i]
            );


        const low =
            Math.round(
                daily.temperature_2m_min[i]
            );


        const rain =
            daily.precipitation_probability_max[i];


        const card =
            document.createElement("div");


        card.className =
            "forecast-card";


        card.innerHTML = `

            <div class="forecast-day">
                ${day}
            </div>

            <div class="forecast-icon">
                ${weather.icon}
            </div>

            <div class="forecast-temp">

                <span class="high">
                    ${high}°
                </span>

                <span class="low">
                    ${low}°
                </span>

            </div>

            <div class="forecast-rain">
                💧 ${rain}%
            </div>

        `;


        forecastContainer.appendChild(
            card
        );

    }

}


function getWeatherInfo(code) {

    const weatherCodes = {

        0: {
            description: "Clear Sky",
            icon: "☀️"
        },

        1: {
            description: "Mainly Clear",
            icon: "🌤️"
        },

        2: {
            description: "Partly Cloudy",
            icon: "⛅"
        },

        3: {
            description: "Overcast",
            icon: "☁️"
        },

        45: {
            description: "Foggy",
            icon: "🌫️"
        },

        48: {
            description: "Rime Fog",
            icon: "🌫️"
        },

        51: {
            description: "Light Drizzle",
            icon: "🌦️"
        },

        53: {
            description: "Drizzle",
            icon: "🌦️"
        },

        55: {
            description: "Heavy Drizzle",
            icon: "🌧️"
        },

        61: {
            description: "Light Rain",
            icon: "🌦️"
        },

        63: {
            description: "Rain",
            icon: "🌧️"
        },

        65: {
            description: "Heavy Rain",
            icon: "🌧️"
        },

        71: {
            description: "Light Snow",
            icon: "🌨️"
        },

        73: {
            description: "Snow",
            icon: "❄️"
        },

        75: {
            description: "Heavy Snow",
            icon: "❄️"
        },

        77: {
            description: "Snow Grains",
            icon: "🌨️"
        },

        80: {
            description: "Rain Showers",
            icon: "🌦️"
        },

        81: {
            description: "Rain Showers",
            icon: "🌧️"
        },

        82: {
            description: "Heavy Showers",
            icon: "⛈️"
        },

        85: {
            description: "Snow Showers",
            icon: "🌨️"
        },

        86: {
            description: "Heavy Snow Showers",
            icon: "❄️"
        },

        95: {
            description: "Thunderstorm",
            icon: "⛈️"
        },

        96: {
            description: "Thunderstorm + Hail",
            icon: "⛈️"
        },

        99: {
            description: "Heavy Thunderstorm",
            icon: "⛈️"
        }

    };


    return (
        weatherCodes[code] || {
            description: "Unknown",
            icon: "🌤️"
        }
    );

}


function formatTime(time) {

    const date =
        new Date(time);


    return date.toLocaleTimeString(
        "en-US",
        {
            hour: "2-digit",
            minute: "2-digit"
        }
    );

}


function updateLocalTime(timezone) {

    try {

        const time =
            new Intl.DateTimeFormat(
                "en-US",
                {
                    timeZone: timezone,
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: true
                }
            ).format(new Date());


        document.getElementById(
            "localTime"
        ).textContent = time;

    } catch (error) {

        document.getElementById(
            "localTime"
        ).textContent = "--:--";

    }

}


function updateBackground(
    weatherCode,
    isDay
) {

    const body =
        document.body;


    if (!isDay) {

        body.style.background =
            "linear-gradient(135deg, #050816, #101936, #172554)";

        return;

    }


    if (
        weatherCode >= 61 &&
        weatherCode <= 82
    ) {

        body.style.background =
            "linear-gradient(135deg, #172554, #334155, #475569)";

    } else if (
        weatherCode >= 95
    ) {

        body.style.background =
            "linear-gradient(135deg, #111827, #312e81, #1e1b4b)";

    } else if (
        weatherCode === 3
    ) {

        body.style.background =
            "linear-gradient(135deg, #334155, #475569, #64748b)";

    } else {

        body.style.background =
            "linear-gradient(135deg, #101936, #1e3a72, #246b91)";

    }

}


locationBtn.addEventListener(
    "click",
    getCurrentLocation
);


function getCurrentLocation() {

    if (!navigator.geolocation) {

        showError(
            "Geolocation is not supported by your browser."
        );

        return;

    }


    showLoading();


    navigator.geolocation.getCurrentPosition(

        async (position) => {

            const latitude =
                position.coords.latitude;

            const longitude =
                position.coords.longitude;


            try {

                const response =
                    await fetch(
                        `${GEOCODING_API}?latitude=${latitude}&longitude=${longitude}&count=1&language=en&format=json`
                    );


                const data =
                    await response.json();


                let city =
                    "Your Location";

                let country =
                    "";


                if (
                    data.results &&
                    data.results.length > 0
                ) {

                    city =
                        data.results[0].name;

                    country =
                        data.results[0].country;

                }


                await getWeather(
                    latitude,
                    longitude,
                    city,
                    country
                );


            } catch (error) {

                showError(
                    "Could not determine your location."
                );

            }

        },

        () => {

            showError(
                "Location permission was denied. Please search for a city instead."
            );

        }

    );

}


function showLoading() {

    loading.classList.remove(
        "hidden"
    );

    weatherContent.classList.add(
        "hidden"
    );

    errorMessage.classList.add(
        "hidden"
    );

}


function hideLoading() {

    loading.classList.add(
        "hidden"
    );

}


function showError(message) {

    hideLoading();

    weatherContent.classList.add(
        "hidden"
    );

    errorMessage.classList.remove(
        "hidden"
    );

    errorText.textContent =
        message;

}