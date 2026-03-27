const map = L.map('map', { zoomControl: false }).setView([4.62, -74.19], 13);
L.control.zoom({ position: 'topright' }).addTo(map);
L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', { attribution: '&copy; CARTO' }).addTo(map);

const API_BASE = 'http://localhost:8001/api';
let pLayer, bLayer, lControl = L.control.layers(null, null, { collapsed: false }).addTo(map);

const busIcon = L.divIcon({
    className: 'custom-bus-icon',
    html: `<div style="background-color:#3b82f6;width:14px;height:14px;border-radius:50%;border:2px solid white;box-shadow:0 0 4px rgba(0,0,0,0.4);"></div>`,
    iconSize: [14, 14], iconAnchor: [7, 7]
});

const getJson = url => fetch(`${url}?t=${Date.now()}`).then(r => r.json());

Promise.all([getJson(`${API_BASE}/localidad`), getJson(`${API_BASE}/paraderos`)]).then(([bData, pData]) => {
    bLayer = L.geoJSON(bData, { style: { color:'#1e3a8a', weight:2, fillOpacity:0.1, dashArray:'5,5' }}).addTo(map);
    lControl.addOverlay(bLayer, "🏙️ Localidad");
    map.fitBounds(bLayer.getBounds(), { padding: [10, 10] });

    const filtered = pData.features.filter(pt => turf.booleanPointInPolygon(pt, bData.features[0]));
    document.getElementById('totalStops').innerText = filtered.length;

    pLayer = L.geoJSON({ type: 'FeatureCollection', features: filtered }, {
        pointToLayer: (f, ll) => L.marker(ll, { icon: busIcon }),
        onEachFeature: (f, l) => {
            const p = f.properties;
            l.bindPopup(`<div class="popup-header">🚌 ${p.name || 'Paradero'}</div><button onclick="zoomTo(${l._leaflet_id})" style="width:100%;margin-top:8px;cursor:pointer">Ver detalles</button>`);
            l.on('click', () => showDetails(p));
        }
    }).addTo(map);
    lControl.addOverlay(pLayer, "🚏 Paraderos");
    
    const list = document.getElementById('stationList');
    filtered.slice(0, 50).forEach(f => {
        const d = document.createElement('div');
        d.className = 'station-item';
        d.innerHTML = `🚏 ${f.properties.name || 'Paradero'}`;
        d.onclick = () => {
            const lay = pLayer.getLayers().find(l => l.feature.properties.id === f.properties.id);
            if(lay) { map.setView(lay.getLatLng(), 17); lay.openPopup(); showDetails(f.properties); }
        };
        list.appendChild(d);
    });
}).catch(e => console.error("Error:", e));

window.openTab = (e, id) => {
    document.querySelectorAll('.tab-button, .tab-content').forEach(el => el.classList.remove('active'));
    e.currentTarget.classList.add('active');
    document.getElementById(id).classList.add('active');
};

const showDetails = p => {
    document.querySelector('.tab-button:nth-child(2)').click();
    const rows = [['ID', p.id], ['Rutas', p.route_ref], ['Operador', p.operator], ['Red', p.network], ['Estado', p.estado]];
    document.getElementById('stationDetails').innerHTML = `<h2>🚌 ${p.name || 'Paradero'}</h2>` + 
        rows.map(([l, v]) => `<div class="station-detail-item"><div class="station-detail-label">${l}</div><div class="station-detail-val">${v || 'N/A'}</div></div>`).join('');
};

window.zoomTo = (id) => {
    const l = pLayer.getLayer(id);
    if(l) { map.setView(l.getLatLng(), 18); showDetails(l.feature.properties); }
};
