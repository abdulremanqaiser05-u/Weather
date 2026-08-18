const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");

const errorBox = document.getElementById("error");

const cityElement = document.getElementById("city");
const countryElement = document.getElementById("country");
const dateElement = document.getElementById("date");

const temperatureElement = document.getElementById("temperature");
const feelsElement = document.getElementById("feels");
const descriptionElement = document.getElementById("description");
const weatherIconElement = document.getElementById("weatherIcon");

const humidityElement = document.getElementById("humidity");
const windElement = document.getElementById("wind");
const visibilityElement = document.getElementById("visibility");
const pressureElement = document.getElementById("pressure");

const sunriseElement = document.getElementById("sunrise");
const sunsetElement = document.getElementById("sunset");
const rainElement = document.getElementById("rain");

const hourlyContainer = document.getElementById("hourlyForecast");
const dailyContainer = document.getElementById("dailyForecast");


/* =====================================
   WEATHER CODES
===================================== */

function weatherInfo(code) {

    const info = {
        0: ["☀️", "Clear sky"],
        1: ["🌤️", "Mainly clear"],
        2: ["⛅", "Partly cloudy"],
        3: ["☁️", "Overcast"],

        45: ["🌫️", "Fog"],
        48: ["🌫️", "Fog"],

        51: ["🌦️", "Light drizzle"],
        53: ["🌦️", "Drizzle"],
        55: ["🌧️", "Heavy drizzle"],

        61: ["🌧️", "Light rain"],
        63: ["🌧️", "Rain"],
        65: ["🌧️", "Heavy rain"],

        71: ["🌨️", "Light snow"],
        73: ["❄️", "Snow"],
        75: ["❄️", "Heavy snow"],

        80: ["🌦️", "Rain showers"],
        81: ["🌧️", "Rain showers"],
        82: ["⛈️", "Heavy showers"],

        95: ["⛈️", "Thunderstorm"],
        96: ["⛈️", "Thunderstorm"],
        99: ["⛈️", "Thunderstorm"]
    };

    return info[code] || ["🌤️", "Unknown"];
}


/* =====================================
   SEARCH CITY
===================================== */

async function findCity(cityName) {

    const url =
        "https://geocoding-api.open-meteo.com/v1/search" +
        "?name=" + encodeURIComponent(cityName) +
        "&count=1" +
        "&language=en" +
        "&format=json";

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("City search failed");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found");
    }

    return data.results[0];
}


/* =====================================
   GET WEATHER
===================================== */

async function loadWeather(
    latitude,
    longitude,
    cityName,
    countryName
) {

    const url =
        "https://api.open-meteo.com/v1/forecast" +
        "?latitude=" + latitude +
        "&longitude=" + longitude +
        "&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,pressure_msl,wind_speed_10m,visibility" +
        "&hourly=temperature_2m,weather_code,precipitation_probability" +
        "&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max" +
        "&timezone=auto" +
        "&forecast_days=7";

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Weather request failed");
    }

    const data = await response.json();

    if (!data.current) {
        throw new Error("Weather data missing");
    }

    displayWeather(
        data,
        cityName,
        countryName
    );
}


/* =====================================
   DISPLAY WEATHER
===================================== */

function displayWeather(
    data,
    cityName,
    countryName
) {

    const current = data.current;

    const info =
        weatherInfo(current.weather_code);


    cityElement.textContent =
        cityName;

    countryElement.textContent =
        countryName || "Current Location";


    dateElement.textContent =
        new Date(current.time).toLocaleDateString(
            "en-US",
            {
                weekday: "long",
                month: "long",
                day: "numeric"
            }
        );


    temperatureElement.textContent =
        Math.round(current.temperature_2m);


    feelsElement.textContent =
        Math.round(
            current.apparent_temperature
        ) + "°";


    weatherIconElement.textContent =
        info[0];


    descriptionElement.textContent =
        info[1];


    humidityElement.textContent =
        Math.round(
            current.relative_humidity_2m
        ) + "%";


    windElement.textContent =
        Math.round(
            current.wind_speed_10m
        ) + " km/h";


    visibilityElement.textContent =
        Math.round(
            current.visibility / 1000
        ) + " km";


    pressureElement.textContent =
        Math.round(
            current.pressure_msl
        ) + " hPa";


    sunriseElement.textContent =
        formatTime(
            data.daily.sunrise[0]
        );


    sunsetElement.textContent =
        formatTime(
            data.daily.sunset[0]
        );


    rainElement.textContent =
        data.daily.precipitation_probability_max[0]
        + "%";


    createHourly(data);

    createDaily(data);

    changeBackground(
        current.weather_code
    );
}


/* =====================================
   TIME
===================================== */

function formatTime(value) {

    return new Date(value).toLocaleTimeString(
        "en-US",
        {
            hour: "numeric",
            minute: "2-digit"
        }
    );
}


/* =====================================
   HOURLY FORECAST
===================================== */

function createHourly(data) {

    hourlyContainer.innerHTML = "";

    const now = new Date();

    let start = 0;

    for (
        let i = 0;
        i < data.hourly.time.length;
        i++
    ) {

        if (
            new Date(data.hourly.time[i]) >= now
        ) {

            start = i;
            break;

        }
    }


    for (
        let i = start;
        i < start + 12;
        i++
    ) {

        if (!data.hourly.time[i]) {
            break;
        }


        const time =
            new Date(
                data.hourly.time[i]
            );


        const info =
            weatherInfo(
                data.hourly.weather_code[i]
            );


        const card =
            document.createElement("div");


        card.className =
            "hour-card";


        if (i === start) {
            card.classList.add("active");
        }


        card.innerHTML = `

            <div class="hour-time">

                ${
                    i === start
                    ? "Now"
                    : time.toLocaleTimeString(
                        "en-US",
                        {
                            hour: "numeric"
                        }
                    )
                }

            </div>

            <div class="hour-icon">

                ${info[0]}

            </div>

            <div class="hour-temp">

                ${Math.round(
                    data.hourly.temperature_2m[i]
                )}°

            </div>

        `;


        hourlyContainer.appendChild(card);
    }
}


/* =====================================
   DAILY FORECAST
===================================== */

function createDaily(data) {

    dailyContainer.innerHTML = "";


    for (
        let i = 0;
        i < data.daily.time.length;
        i++
    ) {

        const date =
            new Date(
                data.daily.time[i]
            );


        const info =
            weatherInfo(
                data.daily.weather_code[i]
            );


        const day =
            i === 0
            ? "Today"
            : date.toLocaleDateString(
                "en-US",
                {
                    weekday: "long"
                }
            );


        const card =
            document.createElement("div");


        card.className =
            "day-card";


        card.innerHTML = `

            <div>

                <div class="day-name">
                    ${day}
                </div>

                <span class="day-date">

                    ${date.toLocaleDateString(
                        "en-US",
                        {
                            month: "short",
                            day: "numeric"
                        }
                    )}

                </span>

            </div>


            <div class="day-weather">

                <div class="day-weather-icon">

                    ${info[0]}

                </div>

            </div>


            <div class="day-description">

                ${info[1]}

            </div>


            <div class="day-temperature">

                <span class="high">

                    ${Math.round(
                        data.daily.temperature_2m_max[i]
                    )}°

                </span>

                <span class="low">

                    ${Math.round(
                        data.daily.temperature_2m_min[i]
                    )}°

                </span>

            </div>

        `;


        dailyContainer.appendChild(card);
    }
}


/* =====================================
   SEARCH BUTTON
===================================== */

searchBtn.addEventListener(
    "click",
    searchWeather
);


async function searchWeather() {

    const cityName =
        cityInput.value.trim();


    if (!cityName) {

        errorBox.textContent =
            "Enter a city name first.";

        return;
    }


    try {

        searchBtn.textContent =
            "Loading...";

        errorBox.textContent = "";


        const location =
            await findCity(cityName);


        await loadWeather(
            location.latitude,
            location.longitude,
            location.name,
            location.country
        );


        localStorage.setItem(
            "lastCity",
            location.name
        );


    } catch (error) {

        console.error(error);

        errorBox.textContent =
            "Could not find that city. Try again.";

    }


    searchBtn.textContent =
        "Search";
}


/* =====================================
   ENTER KEY
===================================== */

cityInput.addEventListener(
    "keydown",
    function(event) {

        if (event.key === "Enter") {
            searchWeather();
        }

    }
);


/* =====================================
   MY LOCATION
===================================== */

locationBtn.addEventListener(
    "click",
    function() {

        if (!navigator.geolocation) {

            errorBox.textContent =
                "Location is not supported.";

            return;
        }


        locationBtn.innerHTML =
            "⌖ Detecting...";


        navigator.geolocation.getCurrentPosition(

            async function(position) {

                try {

                    await loadWeather(
                        position.coords.latitude,
                        position.coords.longitude,
                        "Your Location",
                        ""
                    );

                    errorBox.textContent = "";

                } catch (error) {

                    console.error(error);

                    errorBox.textContent =
                        "Could not load your weather.";

                }


                locationBtn.innerHTML =
                    "<span>⌖</span> My Location";

            },


            function() {

                errorBox.textContent =
                    "Location permission was denied.";

                locationBtn.innerHTML =
                    "<span>⌖</span> My Location";

            }
        );
    }
);


/* =====================================
   BACKGROUND
===================================== */

function changeBackground(code) {

    const bg =
        document.querySelector(".weather-bg");


    if (code <= 1) {

        bg.style.background = `
            radial-gradient(
                circle at 20% 20%,
                rgba(255,190,60,.40),
                transparent 35%
            ),
            linear-gradient(
                135deg,
                #0b1c35,
                #1670b8,
                #071525
            )
        `;

    } else if (code <= 3) {

        bg.style.background = `
            linear-gradient(
                135deg,
                #17283c,
                #38617c,
                #0c1828
            )
        `;

    } else if (code >= 51 && code <= 82) {

        bg.style.background = `
            linear-gradient(
                135deg,
                #07131f,
                #17405c,
                #0a1828
            )
        `;

    } else if (code >= 95) {

        bg.style.background = `
            linear-gradient(
                135deg,
                #090814,
                #241b3d,
                #090d1b
            )
        `;

    }
}


/* =====================================
   START APP
===================================== */

async function startApp() {

    try {

        const saved =
            localStorage.getItem("lastCity")
            || "Islamabad";


        const location =
            await findCity(saved);


        await loadWeather(
            location.latitude,
            location.longitude,
            location.name,
            location.country
        );


    } catch (error) {

        console.error(
            "Weather startup error:",
            error
        );


        errorBox.textContent =
            "Weather could not load. Check your internet connection.";
    }
}


startApp();