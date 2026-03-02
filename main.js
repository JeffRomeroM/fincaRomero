
    const FACTOR_MANZANA = 7026; 
    const map = L.map('map', { zoomControl: false }).setView([12.13, -86.25], 13);

    // SATELITAL (ESRI) - No falla como Google
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'Esri Satellite'
    }).addTo(map);

    map.pm.addControls({
        position: 'topleft',
        drawMarker: false,
        drawCircle: false,
        drawPolygon: true,
        drawPolyline: true,
        removalMode: true
    });

    map.on('pm:create', (e) => {
        const layer = e.layer;
        const color = document.getElementById('polyColor').value;
        const nombre = prompt("Nombre de la parcela:", "Lote " + Math.floor(Math.random()*100));
        
        if(!nombre) { map.removeLayer(layer); return; }

        layer.setStyle({ color: color, fillColor: color, fillOpacity: 0.4, weight: 3 });

        if (e.shape === 'Polygon') {
            const areaM2 = turf.area(layer.toGeoJSON());
            const manzanas = (areaM2 / FACTOR_MANZANA).toFixed(2);
            
            layer.bindTooltip(`<b>${nombre}</b><br>${manzanas} mz`, {
                permanent: true, direction: 'center', className: 'parcel-label'
            }).openTooltip();

            document.getElementById('stats-text').innerHTML = `<b>${nombre}</b>: ${manzanas} mz`;
        }
    });

    function locateUser() {
        map.locate({setView: true, maxZoom: 18, enableHighAccuracy: true});
    }

    map.on('locationfound', (e) => {
        L.circle(e.latlng, e.accuracy, {color: 'blue'}).addTo(map);
    });

    function clearAll() {
        if(confirm("¿Estás seguro de borrar TODAS las parcelas?")) {
            layerGroup.clearLayers();
            document.getElementById('stats-text').innerHTML = "Sin registros";
        }
    }