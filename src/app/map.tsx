"use client"

import 'maplibre-gl/dist/maplibre-gl.css';
import { MapLibreMap, Marker, setWorkerUrl } from "maplibre-gl";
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
            center: [107.74364813741876, 3.84065959940273], 
            zoom: 5.5,
        }); 

        
        map.on("load", async () => { 
            map.addImage("custom-marker", await loadSvg("/icons/marker.svg")); 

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
                "id": "locations-markers", 
                "type": "symbol", 
                "source": "locations", 
                "layout": {
                    "icon-image": "custom-marker",
                    "icon-anchor": "bottom", 
                    "icon-offset": [0, 6], 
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