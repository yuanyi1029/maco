import type { TState } from "@/types/state";

export const MALAYSIA_CODE = 0;
export const MALAYSIA_BOUNDS: TState["bounds"] = [[99.64, 0.85], [119.27, 7.39]];

// values are the code_state values mapped from public/data/states.geojson
// bounds are the state's [[west, south], [east, north]] corners from public/data/states.geojson
export const states: TState[] = [
    { label: "Malaysia", value: MALAYSIA_CODE, bounds: MALAYSIA_BOUNDS },
    { label: "Johor", value: 1, bounds: [[102.46, 1.26], [104.55, 2.84]] },
    { label: "Kedah", value: 2, bounds: [[99.64, 5.07], [101.13, 6.55]] },
    { label: "Kelantan", value: 3, bounds: [[101.33, 4.54], [102.67, 6.25]] },
    { label: "Kuala Lumpur", value: 14, bounds: [[101.61, 3.03], [101.76, 3.25]] },
    { label: "Labuan", value: 15, bounds: [[115.12, 5.18], [115.34, 5.40]] },
    { label: "Malacca", value: 4, bounds: [[101.84, 2.04], [102.60, 2.50]] },
    { label: "Negeri Sembilan", value: 5, bounds: [[101.70, 2.38], [102.70, 3.29]] },
    { label: "Pahang", value: 6, bounds: [[101.33, 2.45], [104.23, 4.78]] },
    { label: "Penang", value: 7, bounds: [[100.17, 5.12], [100.56, 5.59]] },
    { label: "Perak", value: 8, bounds: [[100.36, 3.66], [101.76, 5.94]] },
    { label: "Perlis", value: 9, bounds: [[100.12, 6.25], [100.38, 6.73]] },
    { label: "Putrajaya", value: 16, bounds: [[101.65, 2.87], [101.74, 2.99]] },
    { label: "Sabah", value: 12, bounds: [[115.33, 4.06], [119.27, 7.37]] },
    { label: "Sarawak", value: 13, bounds: [[109.53, 0.85], [115.68, 5.00]] },
    { label: "Selangor", value: 10, bounds: [[100.80, 2.59], [101.98, 3.88]] },
    { label: "Terengganu", value: 11, bounds: [[102.38, 3.88], [103.50, 5.97]] },
];
