// ==========================================================
// WeatherNow - Live Weather Application
// City Search + Current Device Location
// ==========================================================


// ----------------------------------------------------------
// DOM ELEMENTS
// ----------------------------------------------------------

const cityInput =
    document.getElementById("cityInput");

const searchBtn =
    document.getElementById("searchBtn");

const currentLocationBtn =
    document.getElementById(
        "currentLocationBtn"
    );

const welcomeState =
    document.getElementById(
        "welcomeState"
    );

const loadingState =
    document.getElementById(
        "loadingState"
    );

const errorState =
    document.getElementById(
        "errorState"
    );

const weatherResult =
    document.getElementById(
        "weatherResult"
    );

const statusMessage =
    document.getElementById(
        "statusMessage"
    );

const errorMessage =
    document.getElementById(
        "errorMessage"
    );

const loadingMessage =
    document.getElementById(
        "loadingMessage"
    );

const tryAgainBtn =
    document.getElementById(
        "tryAgainBtn"
    );

const locationLabel =
    document.getElementById(
        "locationLabel"
    );

const cityName =
    document.getElementById(
        "cityName"
    );

const countryName =
    document.getElementById(
        "countryName"
    );

const temperature =
    document.getElementById(
        "temperature"
    );

const weatherCondition =
    document.getElementById(
        "weatherCondition"
    );

const weatherIcon =
    document.getElementById(
        "weatherIcon"
    );

const feelsLike =
    document.getElementById(
        "feelsLike"
    );

const humidity =
    document.getElementById(
        "humidity"
    );

const windSpeed =
    document.getElementById(
        "windSpeed"
    );

const windDirection =
    document.getElementById(
        "windDirection"
    );

const lastUpdated =
    document.getElementById(
        "lastUpdated"
    );

const currentDay =
    document.getElementById(
        "currentDay"
    );

const currentDate =
    document.getElementById(
        "currentDate"
    );

const currentTime =
    document.getElementById(
        "currentTime"
    );

const weatherMessage =
    document.getElementById(
        "weatherMessage"
    );

const cityChips =
    document.querySelectorAll(
        ".city-chip"
    );

const rainContainer =
    document.getElementById(
        "rainContainer"
    );

const snowContainer =
    document.getElementById(
        "snowContainer"
    );


// ----------------------------------------------------------
// CREATE WEATHER EFFECT ELEMENTS
// ----------------------------------------------------------

createRain();

createSnow();


// ----------------------------------------------------------
// CITY SEARCH EVENTS
// ----------------------------------------------------------

searchBtn.addEventListener(
    "click",
    searchWeather
);


cityInput.addEventListener(
    "keydown",
    function (event) {

        if (event.key === "Enter") {

            searchWeather();

        }

    }
);


// ----------------------------------------------------------
// CURRENT LOCATION
// ----------------------------------------------------------

currentLocationBtn.addEventListener(
    "click",
    getCurrentLocationWeather
);


// ----------------------------------------------------------
// QUICK CITY BUTTONS
// ----------------------------------------------------------

cityChips.forEach(
    function (chip) {

        chip.addEventListener(
            "click",
            function () {

                cityInput.value =
                    chip.dataset.city;

                searchWeather();

            }
        );

    }
);


// ----------------------------------------------------------
// TRY AGAIN
// ----------------------------------------------------------

tryAgainBtn.addEventListener(
    "click",
    function () {

        hideAllStates();

        welcomeState.classList.remove(
            "hidden"
        );

        cityInput.focus();

    }
);


// ==========================================================
// SEARCH WEATHER USING CITY NAME
// ==========================================================

async function searchWeather() {

    const city =
        cityInput.value.trim();


    statusMessage.textContent =
        "";


    if (city === "") {

        statusMessage.textContent =
            "Please enter a city name.";

        cityInput.focus();

        return;

    }


    setControlsDisabled(true);


    showLoading(
        "Searching for " +
        city +
        "..."
    );


    try {

        const location =
            await getCoordinates(city);


        const weatherData =
            await getWeather(
                location.latitude,
                location.longitude
            );


        displayWeather(
            location,
            weatherData,
            false
        );

    }

    catch (error) {

        console.error(error);


        showError(
            error.message ||
            "Unable to load weather information."
        );

    }

    finally {

        setControlsDisabled(false);

    }

}


// ==========================================================
// CURRENT DEVICE LOCATION
// ==========================================================

function getCurrentLocationWeather() {

    statusMessage.textContent =
        "";


    if (!navigator.geolocation) {

        showError(
            "Your browser does not support location access."
        );

        return;

    }


    setControlsDisabled(true);


    showLoading(
        "Detecting your current location..."
    );


    navigator.geolocation.getCurrentPosition(

        async function (position) {

            try {

                const latitude =
                    position.coords.latitude;


                const longitude =
                    position.coords.longitude;


                loadingMessage.textContent =
                    "Loading weather for your location...";


                const weatherData =
                    await getWeather(
                        latitude,
                        longitude
                    );


                const currentLocation = {

                    name:
                        "Current Location",

                    admin1:
                        "",

                    country:
                        "",

                    latitude:
                        latitude,

                    longitude:
                        longitude

                };


                displayWeather(
                    currentLocation,
                    weatherData,
                    true
                );

            }

            catch (error) {

                console.error(error);


                showError(
                    error.message ||
                    "Unable to load weather for your current location."
                );

            }

            finally {

                setControlsDisabled(
                    false
                );

            }

        },


        function (error) {

            setControlsDisabled(
                false
            );


            switch (error.code) {

                case error.PERMISSION_DENIED:

                    showError(
                        "Location permission was denied. Allow location access in your browser and try again."
                    );

                    break;


                case error.POSITION_UNAVAILABLE:

                    showError(
                        "Your current location could not be determined."
                    );

                    break;


                case error.TIMEOUT:

                    showError(
                        "The location request took too long. Please try again."
                    );

                    break;


                default:

                    showError(
                        "Unable to access your current location."
                    );

            }

        },


        {
            enableHighAccuracy: true,

            timeout: 12000,

            maximumAge: 300000
        }

    );

}


// ==========================================================
// CITY → LATITUDE / LONGITUDE
// ==========================================================

async function getCoordinates(city) {

    const url =
        "https://geocoding-api.open-meteo.com/v1/search" +
        "?name=" +
        encodeURIComponent(city) +
        "&count=1" +
        "&language=en" +
        "&format=json";


    const response =
        await fetch(url);


    if (!response.ok) {

        throw new Error(
            "Location search is currently unavailable."
        );

    }


    const data =
        await response.json();


    if (
        !data.results ||
        data.results.length === 0
    ) {

        throw new Error(
            "City not found. Check the spelling and try again."
        );

    }


    return data.results[0];

}


// ==========================================================
// FETCH CURRENT WEATHER
// ==========================================================

async function getWeather(
    latitude,
    longitude
) {

    const currentVariables = [

        "temperature_2m",

        "relative_humidity_2m",

        "apparent_temperature",

        "weather_code",

        "wind_speed_10m",

        "wind_direction_10m"

    ].join(",");


    const url =
        "https://api.open-meteo.com/v1/forecast" +
        "?latitude=" +
        encodeURIComponent(latitude) +
        "&longitude=" +
        encodeURIComponent(longitude) +
        "&current=" +
        currentVariables +
        "&temperature_unit=celsius" +
        "&wind_speed_unit=kmh" +
        "&timezone=auto";


    const response =
        await fetch(url);


    if (!response.ok) {

        throw new Error(
            "Weather service is currently unavailable."
        );

    }


    const data =
        await response.json();


    if (!data.current) {

        throw new Error(
            "Current weather information is unavailable for this location."
        );

    }


    return data;

}


// ==========================================================
// DISPLAY WEATHER
// ==========================================================

function displayWeather(
    location,
    weatherData,
    isCurrentLocation
) {

    const current =
        weatherData.current;


    if (isCurrentLocation) {

        locationLabel.textContent =
            "YOUR CURRENT LOCATION";


        cityName.textContent =
            "Current Location";


        countryName.textContent =
            formatCoordinates(
                location.latitude,
                location.longitude
            );

    }

    else {

        locationLabel.textContent =
            "CURRENT WEATHER";


        cityName.textContent =
            location.name ||
            "Unknown Location";


        countryName.textContent =
            [
                location.admin1,
                location.country
            ]
            .filter(Boolean)
            .join(", ");

    }


    temperature.textContent =
        Math.round(
            current.temperature_2m
        );


    feelsLike.textContent =
        Math.round(
            current.apparent_temperature
        ) +
        "°C";


    humidity.textContent =
        current.relative_humidity_2m +
        "%";


    windSpeed.textContent =
        Math.round(
            current.wind_speed_10m
        ) +
        " km/h";


    windDirection.textContent =
        getWindDirection(
            current.wind_direction_10m
        );


    const condition =
        getWeatherCondition(
            current.weather_code
        );


    weatherCondition.textContent =
        condition.label;


    weatherIcon.innerHTML =
        `<i class="${condition.icon}" aria-hidden="true"></i>`;


    weatherMessage.textContent =
        condition.message;


    setWeatherTheme(
        condition.theme
    );


    updateDateTime(
        current.time
    );


    lastUpdated.textContent =
        "Updated " +
        formatTime(
            current.time
        );


    hideAllStates();


    weatherResult.classList.remove(
        "hidden"
    );

}


// ==========================================================
// WEATHER CODE INTERPRETATION
// ==========================================================

function getWeatherCondition(code) {

    if (code === 0) {

        return {

            label:
                "Clear Sky",

            icon:
                "fa-solid fa-sun",

            theme:
                "clear",

            message:
                "Clear skies and bright conditions at the moment."

        };

    }


    if (
        [1, 2].includes(code)
    ) {

        return {

            label:
                "Partly Cloudy",

            icon:
                "fa-solid fa-cloud-sun",

            theme:
                "partly-cloudy",

            message:
                "A natural mix of sunshine and clouds is present."

        };

    }


    if (code === 3) {

        return {

            label:
                "Overcast",

            icon:
                "fa-solid fa-cloud",

            theme:
                "cloudy",

            message:
                "Cloud cover is dominating the sky right now."

        };

    }


    if (
        [45, 48].includes(code)
    ) {

        return {

            label:
                "Foggy",

            icon:
                "fa-solid fa-smog",

            theme:
                "fog",

            message:
                "Visibility may be reduced because of fog."

        };

    }


    if (
        [
            51,
            53,
            55,
            56,
            57,
            61,
            63,
            65,
            66,
            67,
            80,
            81,
            82
        ].includes(code)
    ) {

        return {

            label:
                "Rainy",

            icon:
                "fa-solid fa-cloud-rain",

            theme:
                "rain",

            message:
                "Rainy conditions are present. An umbrella may be useful."

        };

    }


    if (
        [
            71,
            73,
            75,
            77,
            85,
            86
        ].includes(code)
    ) {

        return {

            label:
                "Snowy",

            icon:
                "fa-solid fa-snowflake",

            theme:
                "snow",

            message:
                "Snowy conditions are currently being reported."

        };

    }


    if (
        [
            95,
            96,
            99
        ].includes(code)
    ) {

        return {

            label:
                "Thunderstorm",

            icon:
                "fa-solid fa-cloud-bolt",

            theme:
                "storm",

            message:
                "Thunderstorm conditions are present. Stay aware of local conditions."

        };

    }


    return {

        label:
            "Cloudy",

        icon:
            "fa-solid fa-cloud",

        theme:
            "cloudy",

        message:
            "Current atmospheric conditions are being displayed."

    };

}


// ==========================================================
// WEATHER THEME
// ==========================================================

function setWeatherTheme(theme) {

    const themes = [

        "weather-default",

        "weather-clear",

        "weather-partly-cloudy",

        "weather-cloudy",

        "weather-rain",

        "weather-storm",

        "weather-snow",

        "weather-fog"

    ];


    document.body.classList.remove(
        ...themes
    );


    document.body.classList.add(
        "weather-" +
        theme
    );

}


// ==========================================================
// WIND DIRECTION
// ==========================================================

function getWindDirection(
    degrees
) {

    if (
        degrees === null ||
        degrees === undefined
    ) {

        return "--";

    }


    const directions = [

        "N",

        "NE",

        "E",

        "SE",

        "S",

        "SW",

        "W",

        "NW"

    ];


    const index =
        Math.round(
            degrees / 45
        ) %
        8;


    return directions[index];

}


// ==========================================================
// DATE / TIME
// ==========================================================

function updateDateTime(apiTime) {

    const date =
        new Date(apiTime);


    if (
        Number.isNaN(
            date.getTime()
        )
    ) {

        return;

    }


    currentDay.textContent =
        date.toLocaleDateString(
            "en-US",
            {
                weekday:
                    "long"
            }
        );


    currentDate.textContent =
        date.toLocaleDateString(
            "en-US",
            {
                day:
                    "numeric",

                month:
                    "long"
            }
        );


    currentTime.textContent =
        date.toLocaleTimeString(
            "en-US",
            {
                hour:
                    "numeric",

                minute:
                    "2-digit"
            }
        );

}


function formatTime(apiTime) {

    const date =
        new Date(apiTime);


    if (
        Number.isNaN(
            date.getTime()
        )
    ) {

        return "just now";

    }


    return date.toLocaleTimeString(
        "en-US",
        {
            hour:
                "numeric",

            minute:
                "2-digit"
        }
    );

}


// ==========================================================
// COORDINATE DISPLAY
// ==========================================================

function formatCoordinates(
    latitude,
    longitude
) {

    return (
        latitude.toFixed(3) +
        "°, " +
        longitude.toFixed(3) +
        "°"
    );

}


// ==========================================================
// UI STATES
// ==========================================================

function hideAllStates() {

    welcomeState.classList.add(
        "hidden"
    );


    loadingState.classList.add(
        "hidden"
    );


    errorState.classList.add(
        "hidden"
    );


    weatherResult.classList.add(
        "hidden"
    );

}


function showLoading(message) {

    hideAllStates();


    loadingMessage.textContent =
        message ||
        "Fetching the latest weather information.";


    loadingState.classList.remove(
        "hidden"
    );

}


function showError(message) {

    hideAllStates();


    errorMessage.textContent =
        message;


    errorState.classList.remove(
        "hidden"
    );

}


// ==========================================================
// DISABLE CONTROLS WHILE FETCHING
// ==========================================================

function setControlsDisabled(
    disabled
) {

    searchBtn.disabled =
        disabled;


    currentLocationBtn.disabled =
        disabled;


    cityInput.disabled =
        disabled;

}


// ==========================================================
// RAIN EFFECT
// ==========================================================

function createRain() {

    const totalDrops =
        55;


    for (
        let i = 0;
        i < totalDrops;
        i++
    ) {

        const drop =
            document.createElement(
                "span"
            );


        drop.className =
            "rain-drop";


        drop.style.left =
            Math.random() *
            100 +
            "%";


        drop.style.animationDuration =
            (
                0.6 +
                Math.random() *
                0.8
            ) +
            "s";


        drop.style.animationDelay =
            Math.random() *
            2 +
            "s";


        drop.style.opacity =
            0.2 +
            Math.random() *
            0.6;


        rainContainer.appendChild(
            drop
        );

    }

}


// ==========================================================
// SNOW EFFECT
// ==========================================================

function createSnow() {

    const totalFlakes =
        35;


    for (
        let i = 0;
        i < totalFlakes;
        i++
    ) {

        const flake =
            document.createElement(
                "span"
            );


        flake.className =
            "snowflake";


        flake.textContent =
            "•";


        flake.style.left =
            Math.random() *
            100 +
            "%";


        flake.style.fontSize =
            (
                10 +
                Math.random() *
                18
            ) +
            "px";


        flake.style.animationDuration =
            (
                4 +
                Math.random() *
                6
            ) +
            "s";


        flake.style.animationDelay =
            Math.random() *
            5 +
            "s";


        snowContainer.appendChild(
            flake
        );

    }

}