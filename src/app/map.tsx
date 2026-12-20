"use client"

import 'maplibre-gl/dist/maplibre-gl.css';
import { MapLibreMap, NavigationControl, setWorkerUrl } from "maplibre-gl";
import { useEffect, useRef } from "react";

setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).toString());

export default function Map() { 
    const containerRef = useRef<HTMLDivElement>(null); 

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
            center: [109.46, 4.12],
            zoom: 5.5,
            minZoom: 5.5,
            maxBounds: [
                [98.04, -2.13],
                [120.88, 10.32],
            ],
        }); 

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
        });
  
        return () => map.remove(); 
    }, []);

    return (
        <div ref={containerRef} className="h-dvh"/>
    )
}