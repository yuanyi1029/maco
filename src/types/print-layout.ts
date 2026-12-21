export type TOrientation = "portrait" | "landscape";

export type TPrintLayout = {
    title: string;
    subtitle: string;
    width: number;
    height: number;
    margin: number;
    titleBaseline: number;
    map: { x: number; y: number; width: number; height: number };
    view: { center: [number, number]; zoom: number };
    pins: { id: number; x: number; y: number }[];
    pinScale: number;
};
