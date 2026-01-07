let map;
        let gpsMarker;
        let dataBounds;
        let fullDataRows = [];
        let markersCluster = L.markerClusterGroup();  // Cluster group for data markers

        function initMap() {
            map = L.map('map', { center: [14.1361, 121.3612], zoom: 5, layers: [] });
            
            const osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap contributors' });
            const satelliteLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { attribution: 'Tiles &copy; Esri' });
            
            
            const baseLayers = { "Standard Map": osmLayer, "Satellite View": satelliteLayer};
            osmLayer.addTo(map);
            L.control.layers(baseLayers).addTo(map);
            L.control.scale().addTo(map);
            map.addLayer(markersCluster);  // Add cluster group to the map
            
            const legend = L.control({ position: 'topright' });
            legend.onAdd = function() {
                const div = L.DomUtil.create('div', 'legend');
                div.innerHTML = `<h4>Legend</h4><ul><li><span style="color: red;">●</span> Data Pin: Represents a location from the data (clustered)</li><li><span style="color: blue;">●</span> GPS Marker: Your current location</li></ul>`;
                return div;
            };
            legend.addTo(map);
            
            document.getElementById('gpsButton').addEventListener('click', centerOnGPS);
            document.getElementById('resetZoomButton').addEventListener('click', resetMapZoom);
            document.getElementById('resetFilterButton').addEventListener('click', resetFilters);
            document.getElementById('generalSearch').addEventListener('input', filterTable);
            document.getElementById('regionFilter').addEventListener('input', filterTable);
            document.getElementById('DateFilter').addEventListener('input', filterTable);
            document.getElementById('triggerFilter').addEventListener('input', filterTable);
            document.getElementById('closeModal').addEventListener('click', () => document.getElementById('modal').style.display = 'none');
            
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(position => {
                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;
                    gpsMarker = L.marker([lat, lng]).addTo(map).bindPopup('Your Current Location');
                    map.setView([lat, lng], 10);
                }, error => { console.error(error); fetchData(); });
            } else { fetchData(); }
            
            fetchData();
        }

        window.onload = initMap;

        async function fetchData() {
            const apiUrl = 'https://app.sheetlabs.com/LA25/LSDBAPI';
            try {
                const response = await fetch(apiUrl);
                const data = await response.json();
                dataBounds = L.latLngBounds([]);
                const tableBody = document.getElementById('dataTable').getElementsByTagName('tbody')[0];
                markersCluster.clearLayers();  // Clear previous clusters
              
                //parsing data from API//
                data.forEach(item => {
                    const row = tableBody.insertRow();
                    fullDataRows.push(item);
                    row.insertCell(0).innerText = item.LSIDNo || 'N/A';
                    const latitude = parseFloat(item.latitude);
                    row.insertCell(1).innerText = item.YearYYYY || 'N/A'
                    const longitude = parseFloat(item.longitude);
                    row.insertCell(2).innerText = item.Region || 'N/A';
                    row.insertCell(3).innerText = item.Province || 'N/A';
                    row.insertCell(4).innerText = item['LANDSLIDETRIGGERLocalNameInternlName'] || 'N/A'

                    row.addEventListener('click', () => showFullDetails(item, latitude, longitude));
                    
                    if (!isNaN(latitude) && !isNaN(longitude)) {
                        const marker = L.circleMarker([latitude, longitude], { radius: 3, color: 'orange' }).bindPopup(`Pin at (${latitude}, ${longitude})`);
                        markersCluster.addLayer(marker);
                        dataBounds.extend([latitude, longitude]);
                    }
                });
                
                if (dataBounds.isValid()) map.fitBounds(dataBounds);
            } catch (error) { console.error(error); alert('Failed to load data.'); }
        }

        function showFullDetails(item, latitude, longitude) {
            if (!isNaN(latitude) && !isNaN(longitude)) {
                map.setView([latitude, longitude], 17);
            }
            
            const modalContent = document.getElementById('modalContent');
            modalContent.innerHTML = `
                <p><strong>LSID:</strong> ${item.LSIDNo || 'N/A'}</p>
                <p><strong>Year:</strong> ${item.YearYYYY || 'N/A'}</p>
                <p><strong>Month:</strong> ${item.MonthMM || 'N/A'}</p>
                <p><strong>Day:</strong> ${item.DayDD || 'N/A'}</p>
                <p><strong>YYYY-MM-DD:</strong> ${item['YYYYMMDD'] || 'N/A'}</p>
                <p><strong>12 HOUR FORMAT AM/PM:</strong> ${item['12 HOUR FORMAT AM/PM'] || 'N/A'}</p>
                <p><strong>OTHER INFORMATION:</strong> ${item['OTHER INFORMATION (Morning, Afternoon, Evening)'] || 'N/A'}</p>
                <p><strong>Latitude:</strong> ${item.latitude || 'N/A'}</p>
                <p><strong>Longitude:</strong> ${item.longitude || 'N/A'}</p>
                <p><strong>LAT-LONG REMARKS:</strong> ${item['EstimatedLocationExactlocationApproximatelocation'] || 'N/A'}</p>
                <p><strong>LANDSLIDE CATEGORY:</strong> ${item['LANDSLIDECATEGORY'] || 'N/A'}</p>
                <p><strong>LANDSLIDE TRIGGER:</strong> ${item['LANDSLIDETRIGGERLocalNameInternlName'] || 'N/A'}</p>
                <p><strong>ACCUMULATED RAINFALL:</strong> ${item['ACCUMULATED RAINFALL'] || 'N/A'}</p>
                <p><strong>LANDSLIDE LOCATION:</strong> ${item['DetailedLocation']}</p>
                <p><strong>REGION:</strong> ${item.Region || 'N/A'}</p>
                <p><strong>REGION No.:</strong> ${item['Regionno'] || 'N/A'}</p>
                <p><strong>PROVINCE:</strong> ${item.Province || 'N/A'}</p>
                <p><strong>MUNICIPALITY:</strong> ${item.Municipality || 'N/A'}</p>
                <p><strong>BARANGAY:</strong> ${item.Barangay || 'N/A'}</p>
                <p><strong>SITIO:</strong> ${item.Sitio || 'N/A'}</p>
                <p><strong>ELEVATION (masl):</strong> ${item['ELEVATION (masl)'] || 'N/A'}</p>
                <p><strong>LAND COVER:</strong> ${item['LANDCOVERAgricultureBareOpenAreaBuiltupRoadForest'] || 'N/A'}</p>
                <p><strong>Height/Taas (m):</strong> ${item['HeightTaasm'] || 'N/A'}</p>
                <p><strong>Length/Haba (m):</strong> ${item['LengthHabam'] || 'N/A'}</p>
                <p><strong>Width/Lapad (m):</strong> ${item['WidthLapadm'] || 'N/A'}</p>
                <p><strong>OTHER LANDSLIDE EVENT:</strong> ${item['OTHER LANDSLIDE EVENT'] || 'N/A'}</p>
                <p><strong>INFORMATION:</strong> ${item.MoreInformationEarthmaterialetc || 'N/A'}</p>
                <p><strong>GENERAL SOURCES:</strong> ${item['GENERALSOURCESExNewsNDRRMSLIGTASFieldworkMGBSocialMedia'] || 'N/A'}</p>
                <p><strong>SPECIFIC SOURCES:</strong> ${item['SPECIFICSOURCESExNewsNDRRMCLIGTASFieldworkMGBSocialMediaOnlineN'] || 'N/A'}</p>
                <p><strong>SOURCE LINK:</strong> ${item['SOURCELINK'] || 'N/A'}</p>
                <p><strong>IMAGELINK:</strong> ${item.IMAGELINK ? `<img src="${item.IMAGELINK}" alt="Image" style="max-width: 100px;">` : 'N/A'}</p>
            `;
            document.getElementById('modal').style.display = 'block';
        }

        function filterTable() {
            const generalSearch = document.getElementById('generalSearch').value.toLowerCase();
            const regionFilter = document.getElementById('regionFilter').value.toLowerCase();
            const DateFilter = document.getElementById('DateFilter').value.toLowerCase();
            const triggerFilter = document.getElementById('triggerFilter').value.toLowerCase();
            
            const table = document.getElementById('dataTable');
            const rows = table.getElementsByTagName('tbody')[0].rows;
            
            for (let row of rows) {
                let match = true;
                const cells = row.getElementsByTagName('td');
                
                if (generalSearch) {
                    let rowText = Array.from(cells).map(cell => cell.textContent.toLowerCase()).join(' ');
                    if (!rowText.includes(generalSearch)) match = false;
                }
                
                if (regionFilter && cells[2] && cells[2].textContent.toLowerCase().includes(regionFilter) === false) match = false;
                if (DateFilter && cells[1] && cells[1].textContent.toLowerCase().includes(DateFilter) === false) match = false;
                if (triggerFilter && cells[4] && cells[4].textContent.toLowerCase().includes(triggerFilter) === false) match = false;
                
                row.style.display = match ? '' : 'none';
            }
        }

        function resetFilters() {
            document.getElementById('generalSearch').value = '';
            document.getElementById('regionFilter').value = '';
            document.getElementById('DateFilter').value = '';
            document.getElementById('triggerFilter').value = '';
            filterTable();  // Reapply filters to show all rows
        }

        function centerOnGPS() {
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(position => {
                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;
                    if (gpsMarker) {
                        gpsMarker.setLatLng([lat, lng]);
                    } else {
                        gpsMarker = L.marker([lat, lng]).addTo(map).bindPopup('Your Current Location');
                    }
                    map.setView([lat, lng], 10);
                }, error => { console.error('Geolocation error:', error); });
            } else { console.error('Geolocation not supported.'); }
        }

        function resetMapZoom() {
            if (dataBounds && dataBounds.isValid()) {
                map.fitBounds(dataBounds);
            } else {
                map.setView([0, 0], 2);
            }
        }

// Populate table
const tableBody = document.getElementById('table-body');
locations.forEach((loc, index) => {
  const row = document.createElement('tr');
  row.innerHTML = `
    <td>${loc.name}</td>
    <td>${loc.lat}</td>
    <td>${loc.lng}</td>
  `;
  row.addEventListener('click', () => {
    // Pan to location and add marker
    map.setView([loc.lat, loc.lng], 10);
    L.marker([loc.lat, loc.lng]).addTo(map).bindPopup(loc.name).openPopup();
  });
  tableBody.appendChild(row);
});