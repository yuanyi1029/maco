"use client"

import 'maplibre-gl/dist/maplibre-gl.css';
import { MapLibreMap, setWorkerUrl } from "maplibre-gl";
import { useEffect, useRef } from "react";

setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).toString());

export default function Map() { 
    const containerRef = useRef<HTMLDivElement>(null); 

    useEffect(() => { 
        if (!containerRef.current) { 
            return; 
        }

        const map = new MapLibreMap({ 
            container: containerRef.current, 
            style: "https://tiles.openfreemap.org/styles/positron", 
            center: { lat: 3.84065959940273, lng: 107.74364813741876 }, 
            zoom: 5.5,
        }); 

        return () => map.remove(); 
    }, []);

    return (
        <div ref={containerRef} className="h-dvh"/>
    )
}