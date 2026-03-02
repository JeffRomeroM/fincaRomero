// Configuración base
const FACTOR_MANZANA = 7026; // Promedio estándar (7025.84 m²)
let drawnItems = L.featureGroup();

const map = L.map('map', {
    zoomControl: false // Quitamos para moverlo o dejarlo limpio
}).setView([12.8654, -85.2072], 7); // Centro de Nicaragua (ejemplo)

L.tileLayer('https://{s}.tile.google.com/vt/lyrs=y&x={x}&y={y}&z={z}', {
    maxZoom: 20,
    subdomains:['mt0','mt1','mt2','mt3'],
    attribution: 'Google Satellite'
}).addTo(map);

map.addLayer(drawnItems);

// Controles de Dibujo Geoman
map.pm.addControls({
    position: 'topleft',
    drawMarker: false,
    drawCircle: false,
    drawPolyline: true,
    drawRectangle: false,
    drawPolygon: true,
    editMode: true,
    dragMode: true,
    removalMode: true,
});

// Evento al terminar de dibujar
map.on('pm:create', (e) => {
    const layer = e.layer;
    const color = document.getElementById('polyColor').value;
    
    // Pedir nombre al usuario
    const nombre = prompt("Nombre de la parcela:", "Lote " + (drawnItems.getLayers().length + 1));
    if (!nombre) return map.removeLayer(layer);

    // Estilizar
    layer.setStyle({
        color: color,
        fillColor: color,
        fillOpacity: 0.3,
        weight: 3
    });

    // Calcular Área con Turf.js si es polígono
    if (e.shape === 'Polygon') {
        const geojson = layer.toGeoJSON();
        const areaM2 = turf.area(geojson);
        const manzanas = (areaM2 / FACTOR_MANZANA).toFixed(2);
        
        // Etiqueta flotante
        layer.bindTooltip(`${nombre}<br>${manzanas} mz`, {
            permanent: true,
            direction: 'center',
            className: 'parcel-label'
        }).openTooltip();

        document.getElementById('stats-text').innerHTML = `<b>${nombre}</b><br>${manzanas} manzanas`;
    }

    drawnItems.addLayer(layer);
});

// Ubicación en Tiempo Real
document.getElementById('locateBtn').addEventListener('click', () => {
    map.locate({setView: true, maxZoom: 18, enableHighAccuracy: true});
});

map.on('locationfound', (e) => {
    L.circle(e.latlng, e.accuracy, {color: 'blue', fillOpacity: 0.1}).addTo(map);
    L.marker(e.latlng).addTo(map).bindPopup("Tu posición actual").openPopup();
});

// Exportar a KML básico (Para Google Earth)
document.getElementById('exportBtn').addEventListener('click', () => {
    const data = drawnItems.toGeoJSON();
    if (data.features.length === 0) return alert("No hay nada dibujado");

    const blob = new Blob([JSON.stringify(data)], {type: "application/json"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = "finca_export.json"; // Exporta JSON (más compatible con web)
    a.click();
});