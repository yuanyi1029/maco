"use client"

import 'maplibre-gl/dist/maplibre-gl.css';
import { MapLibreMap, NavigationControl, Popup, setWorkerUrl } from "maplibre-gl";
import { useEffect, useRef } from "react";
import type { TLocation } from '@/types/location';
import type { TState } from '@/types/state';
import { MALAYSIA_BOUNDS, MALAYSIA_CODE } from '@/data/states';

setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).toString());

const highlightState = (map: MapLibreMap, code: number) => {
    const isMalaysia = code === MALAYSIA_CODE;

    map.setFilter("states-dim", isMalaysia
        ? ["==", ["get", "code_state"], MALAYSIA_CODE]
        : ["!=", ["get", "code_state"], code]);
    map.setFilter("states-highlight", ["==", ["get", "code_state"], code]);

    map.setPaintProperty("locations-dots", "circle-opacity",
        isMalaysia ? 1 : ["case", ["==", ["get", "code_state"], code], 1, 0.2]);
    map.setPaintProperty("locations-dots", "circle-stroke-opacity",
        isMalaysia ? 1 : ["case", ["==", ["get", "code_state"], code], 1, 0.2]);
    map.setPaintProperty("locations-markers", "icon-opacity",
        isMalaysia ? 1 : ["case", ["==", ["get", "code_state"], code], 1, 0.2]);
};

const showPopup = (
    map: MapLibreMap,
    name: string,
    coordinates: [number, number],
    zoom: number
) => {
    const pinScale = Math.min(Math.max(0.5 + (zoom - 7) * 0.1, 0.5), 1);
    const offset = zoom >= 7 ? 42 * pinScale : 6;

    return new Popup({
        closeButton: false,
        offset,
        className: "font-sans font-semibold",
    })
        .setLngLat(coordinates)
        .setText(name)
        .addTo(map);
};

type TMapProps = {
    selectedState: TState;
    selectedLocation: TLocation | null;
};

export default function Map({
    selectedState,
    selectedLocation
}: TMapProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<MapLibreMap | null>(null);
    const popupRef = useRef<Popup | null>(null);
    const selectedCodeRef = useRef<number>(selectedState.value);

    const loadSvg = async (url: string) => {
        const image = new Image();
        image.src = url;
        await image.decode();
        return image;
    };

    useEffect(() => { 
        if (!containerRef.current) { 
            return; 
        }

        const map = new MapLibreMap({ 
            container: containerRef.current, 
            style: "https://tiles.openfreemap.org/styles/positron", 
            bounds: MALAYSIA_BOUNDS,
            fitBoundsOptions: { padding: 20 },
            // disable rotation with mouse and any tilt
            dragRotate: false, 
            pitchWithRotate: false, 
            touchPitch: false, 
            maxPitch: 0 
        }); 

        mapRef.current = map;

        // disable rotation with finger twist and keyboard
        map.touchZoomRotate.disableRotation();
        map.keyboard.disableRotation();

        // limit zooming out or panning beyond the initial view
        map.setMinZoom(map.getZoom());
        map.setMaxBounds(map.getBounds());

        map.on("load", async () => { 
            map.addControl(new NavigationControl({
                showZoom: true,
                showCompass: false
            }));

            map.addImage("custom-marker", await loadSvg("/icons/marker.svg")); 

            // Unused for now
            map.addSource("country", {
                "type": "geojson", 
                "data": "/data/country.geojson"
            }); 

            map.addSource("mask", {
                "type": "geojson", 
                "data": "/data/mask.geojson",
                "tolerance": 0 
            }); 

            map.addSource("states", {
                "type": "geojson", 
                "data": "/data/states.geojson"
            }); 

            map.addSource("locations", {
                "type": "geojson", 
                "data": "/data/locations.geojson"
            }); 

            map.addLayer({
                "id": "mask-fill", 
                "type": "fill", 
                "source": "mask", 
                "paint": {
                    "fill-color": "#FFFFFF",
                    "fill-opacity": 0.5, 
                },
            });

            map.addLayer({
                "id": "states-fill", 
                "type": "fill", 
                "source": "states", 
                "paint": {
                    "fill-color": "#3A3A3C",
                    "fill-opacity": 0.25, 
                },
            });

            map.addLayer({
                "id": "states-border", 
                "type": "line", 
                "source": "states", 
                "paint": {
                    "line-color": "#3A3A3C",
                    "line-width": 1.5,
                },
            });

            map.addLayer({
                "id": "states-dim",
                "type": "fill",
                "source": "states",
                "paint": {
                    "fill-color": "#FFFFFF",
                    "fill-opacity": 0.6,
                },
            });

            map.addLayer({
                "id": "states-highlight",
                "type": "line",
                "source": "states",
                "paint": {
                    "line-color": "#3A3A3C",
                    "line-width": 1.5,
                },
            });

            map.addLayer({
                "id": "locations-dots", 
                "type": "circle", 
                "source": "locations",
                "maxzoom": 7,  
                "paint": {
                    "circle-radius": [
                        // grow the dots smoothly
                        "interpolate", 
                        // linear rate 
                        ["linear"], 
                        // based on the zoom level 
                        ["zoom"], 
                        // zoom 5: 2px 
                        5, 2,
                        // zoom 7: 4px 
                        7, 4
                    ],
                    "circle-color": "#EA4335", 
                    "circle-stroke-color": "#FFFFFF", 
                    "circle-stroke-width": 1 
                },
            });

            map.addLayer({
                "id": "locations-markers", 
                "type": "symbol", 
                "source": "locations", 
                "minzoom": 7, 
                "layout": {
                    "icon-image": "custom-marker",
                    "icon-size": [
                        // grow the markers smoothly 
                        "interpolate", 
                        // linear rate 
                        ["linear"], 
                        // based on the zoom level 
                        ["zoom"], 
                        // zoom 7: half size  
                        7, 0.5,
                        // zoom 12: full size
                        12, 1
                    ],
                    "icon-anchor": "bottom",
                    "icon-allow-overlap": true,
                },
            });

            ["locations-dots", "locations-markers"].forEach((layerId) => {
                map.on("click", layerId, (event) => {
                    const feature = event.features?.[0];

                    if (!feature || feature.geometry.type !== "Point") {
                        return;
                    }

                    const { name } = feature.properties; 

                    if (typeof name !== "string") { 
                        return;
                    }

                    const [longitude, latitude] = feature.geometry.coordinates;

                    popupRef.current?.remove();
                    popupRef.current = showPopup(map, name, [longitude, latitude], map.getZoom());
                });

                map.on("mouseenter", layerId, () => {
                    map.getCanvas().style.cursor = "pointer";
                });

                map.on("mouseleave", layerId, () => {
                    map.getCanvas().style.cursor = "";
                });
            });

            highlightState(map, selectedCodeRef.current);
        });
  
        return () => {
            map.remove();
            mapRef.current = null;
        };
    }, []);

    useEffect(() => {
        const map = mapRef.current;

        if (!map) {
            return;
        }

        selectedCodeRef.current = selectedState.value;

        popupRef.current?.remove();
        popupRef.current = null;

        if (selectedLocation) {
            const { name, coordinates } = selectedLocation;
            map.flyTo({ center: coordinates, zoom: 10 });
            popupRef.current = showPopup(map, name, coordinates, 10);
        } else {
            map.fitBounds(selectedState.bounds, { padding: 20 });
        }

        if (map.getLayer("states-dim")) {
            highlightState(map, selectedState.value);
        }
    }, [selectedState, selectedLocation]);

    return (
        // override MapLibre's CSS on mobile view to move zoom buttons below the search bar 
        <div ref={containerRef} className="h-dvh max-md:[&_.maplibregl-ctrl-top-right]:top-12!"/>
    )
}