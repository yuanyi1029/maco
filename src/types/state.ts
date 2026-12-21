// a Malaysian state that the map can zoom to
// value is the state's code, matching code_state on a location
// bounds are the state's [[west, south], [east, north]] corners
export type TState = {
    label: string;
    value: number;
    bounds: [[number, number], [number, number]];
};
