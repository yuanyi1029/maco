import type { MapLibreMap } from "maplibre-gl";
import { MALAYSIA_CODE } from "@/data/states";

export const MAP_STYLE = "https://tiles.openfreemap.org/styles/positron";

export const addStateLayers = (map: MapLibreMap) => {
    map.addSource("mask", {
        "type": "geojson", 
        "data": "/data/mask.geojson",
        "tolerance": 0 
    }); 

    map.addSource("states", {
        "type": "geojson", 
        "data": "/data/states.geojson"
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
};

export const highlightStateLayers = (map: MapLibreMap, code: number) => {
    map.setFilter("states-dim", code === MALAYSIA_CODE
        ? ["==", ["get", "code_state"], MALAYSIA_CODE]
        : ["!=", ["get", "code_state"], code]);
    map.setFilter("states-highlight", ["==", ["get", "code_state"], code]);
};
