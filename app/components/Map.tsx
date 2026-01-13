'use client';

import L from 'leaflet';
import { useEffect, useState } from 'react';
import { Circle, MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import { Item } from '../types';

interface MapProps {
    items: Item[];
    onMapClick?: (lat: number, lng: number) => void;
    onMarkerClick?: (item: Item) => void;
    clickedPosition?: { lat: number; lng: number } | null;
    useGeoServer?: boolean;
    geoserverWmsUrl?: string;
    geoserverLayer?: string;
    searchCircle?: { center: [number, number]; radius: number } | null;
}

const DEFAULT_CENTER: [number, number] = [-24.9537, -53.4690];
const DEFAULT_ZOOM = 13;

function MapClickHandler({ onMapClick }: { onMapClick?: (lat: number, lng: number) => void }) {
    const map = useMap();

    useEffect(() => {
        if (!onMapClick) return;

        const handleClick = (e: L.LeafletMouseEvent) => {
            onMapClick(e.latlng.lat, e.latlng.lng);
        };

        map.on('click', handleClick);
        return () => {
            map.off('click', handleClick);
        };
    }, [map, onMapClick]);

    return null;
}

function MapStateSaver() {
    const map = useMap();

    useEffect(() => {
        const handleMoveEnd = () => {
            const center = map.getCenter();
            const zoom = map.getZoom();

            localStorage.setItem('mapState', JSON.stringify({
                center: [center.lat, center.lng],
                zoom: zoom,
            }));
        };

        map.on('moveend', handleMoveEnd);
        map.on('zoomend', handleMoveEnd);

        return () => {
            map.off('moveend', handleMoveEnd);
            map.off('zoomend', handleMoveEnd);
        };
    }, [map]);

    return null;
}

function WMSLayer({ url, layers }: { url: string; layers: string }) {
    const map = useMap();

    useEffect(() => {
        const wmsLayer = L.tileLayer.wms(url, {
            layers: layers,
            format: 'image/png',
            transparent: true,
            version: '1.1.0',
            attribution: 'GeoServer WMS'
        });

        wmsLayer.addTo(map);

        return () => {
            map.removeLayer(wmsLayer);
        };
    }, [map, url, layers]);

    return null;
}

const defaultIcon = L.icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
});

const redIcon = L.icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
    iconRetinaUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
});

L.Marker.prototype.options.icon = defaultIcon;

export default function Map({
    items,
    onMapClick,
    onMarkerClick,
    clickedPosition,
    useGeoServer = false,
    geoserverWmsUrl,
    geoserverLayer = 'eemovel:items',
    searchCircle = null
}: MapProps) {
    const [mapState, setMapState] = useState<{ center: [number, number]; zoom: number } | null>(null);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const savedState = localStorage.getItem('mapState');
            if (savedState) {
                try {
                    const parsed = JSON.parse(savedState);
                    setMapState({
                        center: parsed.center,
                        zoom: parsed.zoom,
                    });
                } catch (e) {
                    setMapState({
                        center: DEFAULT_CENTER,
                        zoom: DEFAULT_ZOOM,
                    });
                }
            } else {
                setMapState({
                    center: DEFAULT_CENTER,
                    zoom: DEFAULT_ZOOM,
                });
            }
        }
    }, []);

    if (!mapState) {
        return (
            <div className="h-full w-full flex items-center justify-center">
                <p className="text-slate-400">Carregando mapa...</p>
            </div>
        );
    }

    return (
        <MapContainer
            center={mapState.center}
            zoom={mapState.zoom}
            style={{ height: '100%', width: '100%' }}
            className="z-0"
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {useGeoServer && geoserverWmsUrl && (
                <WMSLayer url={geoserverWmsUrl} layers={geoserverLayer} />
            )}
            <MapStateSaver />
            {onMapClick && <MapClickHandler onMapClick={onMapClick} />}
            {clickedPosition && (
                <Marker
                    position={[clickedPosition.lat, clickedPosition.lng]}
                    icon={redIcon}
                >
                    <Popup>
                        <div className="text-sm">
                            <p className="text-slate-900 font-medium">Novo ponto selecionado</p>
                            <p className="text-xs text-slate-500 mt-1">
                                Lat: {clickedPosition.lat.toFixed(6)}, Lng: {clickedPosition.lng.toFixed(6)}
                            </p>
                        </div>
                    </Popup>
                </Marker>
            )}
            {searchCircle && (
                <Circle
                    center={searchCircle.center}
                    radius={searchCircle.radius}
                    pathOptions={{
                        color: '#3b82f6',
                        fillColor: '#3b82f6',
                        fillOpacity: 0.2,
                        weight: 2,
                    }}
                />
            )}
            {!useGeoServer && items.map((item) => (
                <Marker
                    key={item.id}
                    position={[item.location.latitude, item.location.longitude]}
                    eventHandlers={{
                        click: () => {
                            if (onMarkerClick) {
                                onMarkerClick(item);
                            }
                        },
                    }}
                >
                    <Popup>
                        <div className="text-sm">
                            <h3 className="font-semibold text-slate-900 mb-1">{item.name}</h3>
                            {item.description && (
                                <p className="text-slate-600 mb-2">{item.description}</p>
                            )}
                            <p className="text-xs text-slate-500">
                                Lat: {item.location.latitude.toFixed(6)}, Lng: {item.location.longitude.toFixed(6)}
                            </p>
                        </div>
                    </Popup>
                </Marker>
            ))}
        </MapContainer>
    );
}
