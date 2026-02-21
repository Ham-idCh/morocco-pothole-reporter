import { useRef, useEffect, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.heat";
import moroccoRegions from "@/data/morocco-regions.json";
import { Report, categoryIcons, categoryLabels, statusLabels } from "@/types/report";

// Fix leaflet default marker icon
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

interface MoroccoMapProps {
  reports: Report[];
  selectedRegion: string | null;
  onRegionSelect: (region: string | null) => void;
  onMapClick?: (lat: number, lng: number) => void;
  onReportSelect?: (report: Report) => void;
  showHeatmap?: boolean;
}

function createCategoryIcon(category: string) {
  const emoji = categoryIcons[category as keyof typeof categoryIcons] || "📌";
  return L.divIcon({
    html: `<div style="font-size:24px;text-align:center;line-height:1;">${emoji}</div>`,
    className: "custom-marker",
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
}

export default function MoroccoMap({
  reports,
  selectedRegion,
  onRegionSelect,
  onMapClick,
  onReportSelect,
  showHeatmap = false,
}: MoroccoMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const geoJsonRef = useRef<L.GeoJSON | null>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);
  const heatLayerRef = useRef<any>(null);
  const selectedRegionRef = useRef(selectedRegion);

  selectedRegionRef.current = selectedRegion;

  // Initialize map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [29.5, -7.5],
      zoom: 6,
      zoomControl: false,
      attributionControl: false,
    });

    L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png").addTo(map);

    mapRef.current = map;
    markersRef.current = L.layerGroup().addTo(map);

    map.on("click", (e: L.LeafletMouseEvent) => {
      onMapClick?.(e.latlng.lat, e.latlng.lng);
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // GeoJSON layer
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (geoJsonRef.current) {
      map.removeLayer(geoJsonRef.current);
    }

    const geoJson = L.geoJSON(moroccoRegions as any, {
      style: (feature) => {
        const isSelected = feature?.properties?.region === selectedRegion;
        return {
          fillColor: isSelected ? "hsl(150, 55%, 28%)" : "hsl(150, 55%, 40%)",
          weight: isSelected ? 3 : 1.5,
          opacity: 1,
          color: isSelected ? "hsl(0, 72%, 45%)" : "hsl(0, 0%, 100%)",
          fillOpacity: isSelected ? 0.45 : 0.2,
        };
      },
      onEachFeature: (feature, layer) => {
        const regionName = feature.properties.region;
        layer.bindTooltip(regionName, {
          permanent: false,
          direction: "center",
          className: "region-tooltip",
        });
        layer.on({
          mouseover: (e) => {
            const l = e.target;
            if (regionName !== selectedRegionRef.current) {
              l.setStyle({ fillOpacity: 0.35, weight: 2 });
            }
          },
          mouseout: () => {
            geoJson.resetStyle();
          },
          click: (e) => {
            if (selectedRegionRef.current === regionName) {
              onRegionSelect(null);
              map.flyTo([29.5, -7.5], 6, { duration: 0.8 });
            } else {
              onRegionSelect(regionName);
              const bounds = (layer as any).getBounds?.();
              if (bounds) {
                map.flyToBounds(bounds, { padding: [50, 50], duration: 0.8 });
              }
            }
          },
        });
      },
    }).addTo(map);

    geoJsonRef.current = geoJson;
  }, [selectedRegion, onRegionSelect]);

  // Markers
  useEffect(() => {
    const markers = markersRef.current;
    if (!markers) return;

    markers.clearLayers();

    if (showHeatmap) return; // Hide markers when heatmap is on

    reports.forEach((report) => {
      const marker = L.marker([report.lat, report.lng], {
        icon: createCategoryIcon(report.category),
      });

      marker.bindPopup(`
        <div style="text-align:right;direction:rtl;">
          <p style="font-weight:600;font-size:14px;margin:0;">${report.title}</p>
          <p style="font-size:12px;color:#888;margin:4px 0;">
            ${categoryLabels[report.category]} • ${statusLabels[report.status]}
          </p>
          <p style="font-size:12px;margin:0;">👍 ${report.votes} تصويت</p>
        </div>
      `);

      marker.on("click", () => onReportSelect?.(report));
      marker.addTo(markers);
    });
  }, [reports, onReportSelect, showHeatmap]);

  // Heatmap layer
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Remove existing heat layer
    if (heatLayerRef.current) {
      map.removeLayer(heatLayerRef.current);
      heatLayerRef.current = null;
    }

    if (showHeatmap && reports.length > 0) {
      const heatData: [number, number, number][] = reports.map((r) => [
        r.lat,
        r.lng,
        Math.max(r.votes, 1) * 0.5,
      ]);

      heatLayerRef.current = (L as any).heatLayer(heatData, {
        radius: 30,
        blur: 20,
        maxZoom: 12,
        max: Math.max(...reports.map((r) => r.votes), 10),
        gradient: {
          0.2: "#ffffb2",
          0.4: "#fed976",
          0.6: "#feb24c",
          0.8: "#f03b20",
          1.0: "#bd0026",
        },
      }).addTo(map);
    }
  }, [reports, showHeatmap]);

  return (
    <div className="relative h-full w-full overflow-hidden rounded-xl border border-border shadow-lg">
      <div ref={mapContainerRef} className="h-full w-full" />
      {selectedRegion && (
        <div className="absolute top-4 right-4 z-[1000] bg-card/90 backdrop-blur-sm rounded-lg px-4 py-2 shadow-md border border-border">
          <div className="flex items-center gap-2" dir="rtl">
            <span className="text-sm font-semibold text-foreground">{selectedRegion}</span>
            <button
              onClick={() => onRegionSelect(null)}
              className="text-muted-foreground hover:text-foreground text-xs"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
