
import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export default function OceanMap({ lat, lon, onPick }) {
  const mapElement = useRef(null);
  const mapInstance = useRef(null);
  const markerRef = useRef(null);
  const onPickRef = useRef(onPick);

  // Keep the latest callback without recreating the map
  onPickRef.current = onPick;

  // Initialize map only once
  useEffect(() => {
    if (!mapElement.current || mapInstance.current) return;

    const map = L.map(mapElement.current, {
      center: [13.5, 88.5],
      zoom: 5,
      minZoom: 4,
      maxZoom: 12,
      maxBounds: [
        [-2, 75],
        [27, 103]
      ],
      maxBoundsViscosity: 0.8,
      zoomControl: false
    });

    mapInstance.current = map;

    // Satellite imagery
    L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      {
        attribution:
          'Tiles © <a href="https://www.esri.com/">Esri</a> | Sources: Esri, Maxar, Earthstar Geographics',
        maxZoom: 18
      }
    ).addTo(map);

    // Zoom controls
    L.control.zoom({
      position: "topleft"
    }).addTo(map);

    // Selected location marker
    const oceanIcon = L.divIcon({
      className: "ocean-marker-wrapper",
      html: `
        <div class="ocean-marker">
          <div class="ocean-marker-dot"></div>
        </div>
      `,
      iconSize: [30, 30],
      iconAnchor: [15, 15]
    });

    markerRef.current = L.marker([lat, lon], {
      icon: oceanIcon
    }).addTo(map);

    // Region labels
    const addRegionLabel = (name, position) => {
      const label = L.divIcon({
        className: "ocean-region-label",
        html: `<span>${name}</span>`,
        iconSize: [130, 25],
        iconAnchor: [65, 12]
      });

      L.marker(position, {
        icon: label,
        interactive: false
      }).addTo(map);
    };

    addRegionLabel("NORTHERN BAY", [19, 89]);
    addRegionLabel("CENTRAL BAY", [14, 89]);
    addRegionLabel("SOUTHERN BAY", [8.5, 89]);

    // Select coordinates by clicking the map
    map.on("click", (event) => {
      const selectedLat = event.latlng.lat;
      const selectedLon = event.latlng.lng;

      // Keep selection within the Bay of Bengal area
      if (
        selectedLat < 5 ||
        selectedLat > 23 ||
        selectedLon < 80 ||
        selectedLon > 100
      ) {
        return;
      }

      onPickRef.current?.(
        Number(selectedLat.toFixed(4)),
        Number(selectedLon.toFixed(4))
      );
    });

    // Correct map sizing after the component mounts
    requestAnimationFrame(() => {
      map.invalidateSize();
    });

    const handleResize = () => map.invalidateSize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      map.remove();
      mapInstance.current = null;
      markerRef.current = null;
    };
  }, []);

  // Update marker when coordinates change
  useEffect(() => {
    if (markerRef.current) {
      markerRef.current.setLatLng([lat, lon]);
    }
  }, [lat, lon]);

  return (
    <div
      ref={mapElement}
      className="ocean-leaflet-map"
      aria-label="Interactive satellite map of the Bay of Bengal"
    />
  );
}
