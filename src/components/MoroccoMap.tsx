import { useRef, useState } from "react";
import { MapContainer, TileLayer, GeoJSON, Marker, Popup, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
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

function MapClickHandler({ onClick }: { onClick?: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onClick?.(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function RegionLayer({
  selectedRegion,
  onRegionSelect,
}: {
  selectedRegion: string | null;
  onRegionSelect: (region: string | null) => void;
}) {
  const map = useMap();
  const geoJsonRef = useRef<L.GeoJSON | null>(null);

  const style = (feature: any) => {
    const isSelected = feature?.properties?.region === selectedRegion;
    return {
      fillColor: isSelected ? "hsl(150, 55%, 28%)" : "hsl(150, 55%, 40%)",
      weight: isSelected ? 3 : 1.5,
      opacity: 1,
      color: isSelected ? "hsl(0, 72%, 45%)" : "hsl(0, 0%, 100%)",
      fillOpacity: isSelected ? 0.45 : 0.2,
    };
  };

  const onEachFeature = (feature: any, layer: L.Layer) => {
    const regionName = feature.properties.region;
    layer.bindTooltip(regionName, {
      permanent: false,
      direction: "center",
      className: "region-tooltip",
    });
    (layer as any).on({
      mouseover: (e: any) => {
        const l = e.target;
        if (regionName !== selectedRegion) {
          l.setStyle({ fillOpacity: 0.35, weight: 2 });
        }
      },
      mouseout: () => {
        if (geoJsonRef.current) {
          geoJsonRef.current.resetStyle();
        }
      },
      click: () => {
        if (selectedRegion === regionName) {
          onRegionSelect(null);
          map.flyTo([29.5, -7.5], 5.5, { duration: 0.8 });
        } else {
          onRegionSelect(regionName);
          const bounds = (layer as any).getBounds?.();
          if (bounds) {
            map.flyToBounds(bounds, { padding: [50, 50], duration: 0.8 });
          }
        }
      },
    });
  };

  return (
    <GeoJSON
      key={selectedRegion || "all"}
      ref={(ref) => {
        geoJsonRef.current = ref;
      }}
      data={moroccoRegions as any}
      style={style}
      onEachFeature={onEachFeature}
    />
  );
}

export default function MoroccoMap({
  reports,
  selectedRegion,
  onRegionSelect,
  onMapClick,
  onReportSelect,
}: MoroccoMapProps) {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-xl border border-border shadow-lg">
      <MapContainer
        center={[29.5, -7.5]}
        zoom={5.5}
        className="h-full w-full"
        zoomControl={false}
        attributionControl={false}
      >
        <TileLayer url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png" />
        <RegionLayer selectedRegion={selectedRegion} onRegionSelect={onRegionSelect} />
        <MapClickHandler onClick={onMapClick} />
        {reports.map((report) => (
          <Marker
            key={report.id}
            position={[report.lat, report.lng]}
            icon={createCategoryIcon(report.category)}
            eventHandlers={{
              click: () => onReportSelect?.(report),
            }}
          >
            <Popup>
              <div className="text-right" dir="rtl">
                <p className="font-semibold text-sm">{report.title}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {categoryLabels[report.category]} • {statusLabels[report.status]}
                </p>
                <p className="text-xs mt-1">👍 {report.votes} تصويت</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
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
