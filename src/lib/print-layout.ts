import { MALAYSIA_CODE } from "@/data/states";
import { countLabel } from "@/lib/utils";
import type { TLocation } from "@/types/location";
import type { TPrintLayout, TOrientation } from "@/types/print-layout";
import type { TState } from "@/types/state";

const A4_SHORT = 595.28;
const A4_LONG = 841.89;

const MARGIN = 24;
const HEADER_HEIGHT = 21;
const MAP_PADDING = 20;

export const PAGE_STYLE = {
    text: "#0A0A0A",
    mutedText: "#525252",
    titleSize: 14,
    subtitleSize: 11,
    creditSize: 8,
};

export const PIN = { src: "/icons/marker.svg", width: 15, height: 21, tipX: 7.5, tipY: 20.5 };

export const CREDIT = "OpenFreeMap © OpenMapTiles Data from OpenStreetMap";

const TILE_SIZE = 512;

const toMercator = ([longitude, latitude]: [number, number]) => ({
    x: longitude / 360 + 0.5,
    y: 0.5 - Math.log(Math.tan(Math.PI / 4 + (latitude * Math.PI) / 360)) / (2 * Math.PI),
});

const fromMercator = ({ x, y }: { x: number; y: number }): [number, number] => [
    (x - 0.5) * 360,
    (Math.atan(Math.exp((0.5 - y) * 2 * Math.PI)) * 360) / Math.PI - 90,
];

const fitState = ({ bounds }: TState, orientation: TOrientation) => {
    const isPortrait = orientation === "portrait";
    const width = isPortrait ? A4_SHORT : A4_LONG;
    const height = isPortrait ? A4_LONG : A4_SHORT;
    const map = {
        x: MARGIN,
        y: MARGIN + HEADER_HEIGHT,
        width: width - MARGIN * 2,
        height: height - MARGIN * 2 - HEADER_HEIGHT,
    };

    const southWest = toMercator(bounds[0]);
    const northEast = toMercator(bounds[1]);
    const center = {
        x: (southWest.x + northEast.x) / 2,
        y: (southWest.y + northEast.y) / 2,
    };
    const scale = Math.min(
        (map.width - MAP_PADDING * 2) / (northEast.x - southWest.x),
        (map.height - MAP_PADDING * 2) / (southWest.y - northEast.y)
    );

    return { width, height, map, center, scale };
};

export const getBestOrientation = (state: TState): TOrientation =>
    fitState(state, "landscape").scale > fitState(state, "portrait").scale
        ? "landscape"
        : "portrait";

type TPrintLayoutOptions = {
    state: TState;
    orientation: TOrientation;
    schools: TLocation[];
};

export const createPrintLayout = ({
    state,
    orientation,
    schools
}: TPrintLayoutOptions): TPrintLayout => {
    const { width, height, map, center, scale } = fitState(state, orientation);
    const isMalaysia = state.value === MALAYSIA_CODE;

    const isShown = ({ code_state }: { code_state: number }) =>
        isMalaysia || code_state === state.value;

    const project = (coordinates: [number, number]) => {
        const { x, y } = toMercator(coordinates);
        return {
            x: map.x + map.width / 2 + (x - center.x) * scale,
            y: map.y + map.height / 2 + (y - center.y) * scale,
        };
    };

    const shownSchools = schools.filter(isShown);

    return {
        title: state.label,
        subtitle: countLabel(shownSchools.length),
        width,
        height,
        margin: MARGIN,
        titleBaseline: MARGIN + PAGE_STYLE.titleSize,
        map,
        view: { center: fromMercator(center), zoom: Math.log2(scale / TILE_SIZE) },
        pins: shownSchools
            .map(({ id, coordinates }) => ({ id, ...project(coordinates) }))
            .sort((a, b) => a.y - b.y),
        pinScale: isMalaysia ? 0.35 : 0.9,
    };
};
