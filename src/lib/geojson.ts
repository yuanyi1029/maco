import type { TLocation } from "@/types/location";

type TLocationFeature = {
    properties: Omit<TLocation, "coordinates">;
    geometry: { coordinates: TLocation["coordinates"] };
};

export const loadSchools = async (): Promise<TLocation[]> => {
    const response = await fetch("/data/locations.geojson");

    if (!response.ok) {
        throw new Error(`Could not load schools: ${response.status}`);
    }

    const { features }: { features: TLocationFeature[] } = await response.json();

    return features.map(({ properties, geometry }) => ({
        ...properties,
        coordinates: geometry.coordinates,
    }));
};
