import { MapLibreMap, type ExpressionSpecification } from "maplibre-gl";
import { MALAYSIA_CODE } from "@/data/states";
import { addStateLayers, highlightStateLayers, MAP_STYLE } from "@/lib/map-layers";
import type { TPrintLayout } from "@/types/print-layout";

const PIXEL_RATIO = 3;
const TIMEOUT = 30_000;

type TRing = [number, number][];

const WORLD: TRing = [[-180, -85], [180, -85], [180, 85], [-180, 85], [-180, -85]];

type TStateFeature = {
    properties: { code_state: number };
    geometry:
        | { type: "Polygon"; coordinates: TRing[] }
        | { type: "MultiPolygon"; coordinates: TRing[][] };
};

const loadPolygons = async (code: number, signal: AbortSignal) => {
    const response = await fetch("/data/states.geojson", { signal });

    if (!response.ok) {
        throw new Error(`Could not load states: ${response.status}`);
    }

    const { features }: { features: TStateFeature[] } = await response.json();

    return features
        .filter(({ properties }) => code === MALAYSIA_CODE || properties.code_state === code)
        .flatMap(({ geometry }) =>
            geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates);
};

const hideSurroundings = (map: MapLibreMap, code: number, polygons: TRing[][]) => {
    if (code === MALAYSIA_CODE) {
        map.setPaintProperty("mask-fill", "fill-opacity", 1);
    } else {
        const outlines = polygons.map(([outline]) => outline);
        const gaps = polygons.flatMap(([, ...holes]) => holes).map((hole) => [hole]);

        map.addSource("cover", {
            type: "geojson",
            data: {
                type: "Feature",
                properties: {},
                geometry: { type: "MultiPolygon", coordinates: [[WORLD, ...outlines], ...gaps] },
            },
            tolerance: 0,
        });
        map.addLayer({
            id: "cover-fill",
            type: "fill",
            source: "cover",
            paint: { "fill-color": "#FFFFFF" },
        }, "states-highlight");
    }

    const isInside: ExpressionSpecification =
        ["within", { type: "MultiPolygon", coordinates: polygons }];

    map.getStyle().layers.filter((layer) => layer.type === "symbol").forEach(({ id, filter }) => {
        map.setFilter(id, filter ? ["all", filter as ExpressionSpecification, isInside] : isInside);
        map.moveLayer(id);
    });
};

type TMapImageOptions = {
    layout: Pick<TPrintLayout, "map" | "view">;
    code: number;
    signal: AbortSignal;
};

const decode = async (url: string) => {
    const image = new Image();
    image.src = url;
    await image.decode();
    return url;
};

export const createMapImage = async ({
    layout,
    code,
    signal
}: TMapImageOptions): Promise<string> => {
    const polygons = await loadPolygons(code, signal);
    signal.throwIfAborted();

    const container = document.createElement("div");
    container.style.cssText =
        `position:fixed;top:0;left:-10000px;width:${layout.map.width}px;height:${layout.map.height}px`;
    container.inert = true;
    document.body.append(container);

    const map = new MapLibreMap({
        container,
        style: MAP_STYLE,
        center: layout.view.center,
        zoom: layout.view.zoom,
        pixelRatio: PIXEL_RATIO,
        interactive: false,
        attributionControl: false,
        fadeDuration: 0,
        canvasContextAttributes: { preserveDrawingBuffer: true },
    });

    try {
        const url = await new Promise<string>((resolve, reject) => {
            const timeout = AbortSignal.timeout(TIMEOUT);
            timeout.addEventListener("abort", () => reject(timeout.reason));
            signal.addEventListener("abort", () => reject(signal.reason));
            map.on("error", ({ error }) => reject(error));

            map.on("load", () => {
                addStateLayers(map);
                highlightStateLayers(map, code);
                hideSurroundings(map, code, polygons);
                map.once("idle", () => resolve(map.getCanvas().toDataURL("image/jpeg", 0.92)));
            });
        });

        return await decode(url);
    } finally {
        map.remove();
        container.remove();
    }
};
