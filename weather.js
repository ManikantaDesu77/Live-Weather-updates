// Weather Code Dictionary
const codes = { 
    0: "Clear", 1: "Mainly Clear", 2: "Partly Cloudy", 3: "Overcast", 
    45: "Fog", 48: "Rime Fog", 51: "Drizzle", 53: "Mod. Drizzle",
    61: "Rain", 63: "Mod. Rain", 65: "Heavy Rain", 
    71: "Snow", 80: "Showers", 95: "Thunderstorm"
};

// Top 10 Metro Cities split for left and right panels
const leftCities = [
    { name: "New Delhi", state: "Delhi", lat: 28.6139, lon: 77.2090 },
    { name: "Mumbai", state: "Maharashtra", lat: 19.0760, lon: 72.8777 },
    { name: "Kolkata", state: "West Bengal", lat: 22.5726, lon: 88.3639 },
    { name: "Chennai", state: "Tamil Nadu", lat: 13.0827, lon: 80.2707 },
    { name: "Bengaluru", state: "Karnataka", lat: 12.9716, lon: 77.5946 }
];

const rightCities = [
    { name: "Hyderabad", state: "Telangana", lat: 17.3850, lon: 78.4867 },
    { name: "Pune", state: "Maharashtra", lat: 18.5204, lon: 73.8567 },
    { name: "Ahmedabad", state: "Gujarat", lat: 23.0225, lon: 72.5714 },
    { name: "Jaipur", state: "Rajasthan", lat: 26.9124, lon: 75.7873 },
    { name: "Surat", state: "Gujarat", lat: 21.1702, lon: 72.8311 }
];

// Load Side Panels
async function populateSidePanel(cities, elementId) {
    const panel = document.getElementById(elementId);
    
    // Fetch all cities in parallel for speed
    const requests = cities.map(city => 
        fetch(`https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current_weather=true`)
        .then(res => res.json())
        .then(data => ({ city, data }))
    );

    const results = await Promise.all(requests);

    results.forEach(({ city, data }) => {
        const temp = Math.round(data.current_weather.temperature);
        const condition = codes[data.current_weather.weathercode] || "Clear";

        const card = document.createElement('div');
        card.className = 'mini-card';
        card.innerHTML = `
            <div class="mini-info">
                <strong>${city.name}</strong>
                <span>${condition}</span>
            </div>
            <div class="mini-temp">${temp}°</div>
        `;
        
        // When a mini-card is clicked, update the center widget
        card.onclick = () => {
            document.getElementById('cityName').innerText = city.name;
            document.getElementById('stateName').innerText = `${city.state}, India`;
            fetchWeather(city.lat, city.lon);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        };
        
        panel.appendChild(card);
    });
}

// Center Widget Fetching & Live IST
async function fetchWeather(lat, lon) {
    try {
        const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
        const data = await res.json();
        const cur = data.current_weather;

        document.getElementById('temp').innerText = `${Math.round(cur.temperature)}°`;
        document.getElementById('wind').innerText = `${cur.windspeed} km/h`;
        
        const liveTime = new Date();
        document.getElementById('time').innerText = liveTime.toLocaleTimeString('en-IN', {
            timeZone: 'Asia/Kolkata', 
            hour: '2-digit', 
            minute: '2-digit',
            hour12: true
        });
        
        document.getElementById('condition').innerText = codes[cur.weathercode] || "Variable";
    } catch (err) {
        console.error("Weather fetch failed", err);
    }
}

// Search Logic
const searchInput = document.getElementById('citySearch');
const dropdown = document.getElementById('dropdown');

searchInput.addEventListener('input', async (e) => {
    const query = e.target.value;
    if (query.length < 2) {
        dropdown.style.display = 'none';
        return;
    }
    try {
        const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${query}&count=10&language=en&format=json`);
        const data = await res.json();
        if (data.results) {
            const indianCities = data.results.filter(loc => loc.country_code === "IN");
            if (indianCities.length > 0) {
                dropdown.innerHTML = '';
                dropdown.style.display = 'block';
                indianCities.forEach(city => {
                    const item = document.createElement('div');
                    item.className = 'suggestion-item';
                    item.innerHTML = `<strong>${city.name}</strong> <span>${city.admin1 || ''}, India</span>`;
                    item.onclick = () => {
                        searchInput.value = ''; 
                        dropdown.style.display = 'none';
                        document.getElementById('cityName').innerText = city.name;
                        document.getElementById('stateName').innerText = `${city.admin1 || "India"}, India`;
                        fetchWeather(city.latitude, city.longitude);
                    };
                    dropdown.appendChild(item);
                });
            } else {
                dropdown.style.display = 'none';
            }
        }
    } catch (err) { console.error("Search failed", err); }
});

window.onclick = (e) => { 
    if (e.target !== searchInput) dropdown.style.display = 'none'; 
};

// Initial Load execution
populateSidePanel(leftCities, 'left-panel');
populateSidePanel(rightCities, 'right-panel');

// Start Center Widget with Vijayawada
document.getElementById('cityName').innerText = "Vijayawada";
document.getElementById('stateName').innerText = "Andhra Pradesh, India";
fetchWeather(16.5062, 80.6480);