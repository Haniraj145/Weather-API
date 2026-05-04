const input = document.getElementById("in")
const city = document.getElementById("city")
const date = document.getElementById("date")
const cloud = document.getElementById("logo")
const icon = document.getElementById("icon")
const temp = document.getElementById("temp")
const max = document.getElementById("max")
const max2 = document.getElementById("max2")

const feel = document.querySelector(".feel p")
const hum = document.querySelector(".hum p")
const wind = document.querySelector(".wind p")
const press = document.querySelector(".press p")

// 🔍 Get Latitude & Longitude
async function getCoordinates(cityName) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${cityName}`

  const res = await fetch(url)
  const data = await res.json()

  if (!data.results) {
    alert("City not found!")
    return null
  }

  return {
    name: data.results[0].name,
    lat: data.results[0].latitude,
    lon: data.results[0].longitude,
    country: data.results[0].country
  }
}

// 🌤️ Weather code mapping
function getWeatherInfo(code) {
  if (code === 0) return { text: "Clear Sky", icon: "☀️" }
  if (code <= 3) return { text: "Cloudy", icon: "☁️" }
  if (code <= 48) return { text: "Fog", icon: "🌫️" }
  if (code <= 67) return { text: "Rain", icon: "🌧️" }
  if (code <= 77) return { text: "Snow", icon: "❄️" }
  if (code <= 99) return { text: "Storm", icon: "⛈️" }

  return { text: "Unknown", icon: "❓" }
}

// 🎨 Background + Animation
function setBackground(weatherText) {
  document.body.classList.remove("clear", "rain", "cloud")

  if (weatherText.includes("Clear")) {
    document.body.classList.add("clear")
  } 
  else if (weatherText.includes("Rain") || weatherText.includes("Storm")) {
    document.body.classList.add("rain")
    createRain()
  } 
  else {
    document.body.classList.add("cloud")
  }
}

// 🌧️ Rain animation
function createRain() {
  document.querySelectorAll(".rain-drop").forEach(el => el.remove())

  for (let i = 0; i < 50; i++) {
    const drop = document.createElement("div")
    drop.classList.add("rain-drop")

    drop.style.left = Math.random() * window.innerWidth + "px"
    drop.style.animationDuration = (Math.random() * 1 + 0.5) + "s"

    document.body.appendChild(drop)
  }
}

// 🚀 Get Weather
async function getWeather(lat, lon, locationName) {
  const api = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,pressure_msl,weather_code&hourly=temperature_2m&timezone=auto`

  try {
    const response = await fetch(api)
    const data = await response.json()

    city.innerText = locationName
    date.innerText = new Date().toLocaleString()

    temp.innerText = `${data.current.temperature_2m}°C`

    const temps = data.hourly.temperature_2m
    max.innerText = `Min: ${Math.min(...temps)}°C`
    max2.innerText = `Max: ${Math.max(...temps)}°C`

    feel.innerText = `Feels Like ${data.current.temperature_2m}°C`
    hum.innerText = `Humidity ${data.current.relative_humidity_2m}%`
    wind.innerText = `Wind ${data.current.wind_speed_10m} km/h`
    press.innerText = `Pressure ${data.current.pressure_msl} hPa`

    const weather = getWeatherInfo(data.current.weather_code)
    cloud.innerText = weather.text
    icon.innerText = weather.icon

    // ✅ BACKGROUND CHANGE
    setBackground(weather.text)

  } catch (error) {
    console.log("Error:", error)
  }
}

// 🔍 Search
input.addEventListener("keypress", async (e) => {
  if (e.key === "Enter") {
    const cityName = input.value.trim()

    if (!cityName) return

    const location = await getCoordinates(cityName)
    if (!location) return

    getWeather(
      location.lat,
      location.lon,
      `${location.name}, ${location.country}`
    )
  }
})