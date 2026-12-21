"use client";

import Map from "./map";
import SchoolSearch from "@/components/school-search";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectSeparator,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { MALAYSIA_CODE, states } from "@/data/states";
import type { TLocation } from "@/types/location";
import { useState } from "react";

export default function Home() {
    const [selectedCode, setSelectedCode] = useState(MALAYSIA_CODE);
    const [selectedLocation, setSelectedLocation] = useState<TLocation | null>(null);
    const selectedState = states.find((state) => state.value === selectedCode) ?? states[0];

    const countryOptions = states.filter((state) => state.value === MALAYSIA_CODE);
    const stateOptions = states.filter((state) => state.value !== MALAYSIA_CODE);

    const selectState = (code: number | null) => {
        setSelectedCode(code ?? MALAYSIA_CODE);
        setSelectedLocation(null);
    };

    const selectLocation = (location: TLocation) => {
        setSelectedCode(location.code_state);
        setSelectedLocation(location);
    };

    return (
        <main className="relative h-dvh">
            <div className="absolute top-2.5 right-2.5 left-2.5 z-10 flex flex-col-reverse items-start gap-2 md:right-auto md:flex-row">
                <Select
                    items={states}
                    value={selectedCode}
                    onValueChange={selectState}
                >
                    <SelectTrigger className="w-[180px] bg-background max-md:data-[size=default]:h-10">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                            <SelectLabel>Country</SelectLabel>
                            {countryOptions.map((state) => (
                                <SelectItem key={state.value} value={state.value}>
                                    {state.label}
                                </SelectItem>
                            ))}
                        </SelectGroup>
                        <SelectSeparator />
                        <SelectGroup>
                            <SelectLabel>States</SelectLabel>
                            {stateOptions.map((state) => (
                                <SelectItem key={state.value} value={state.value}>
                                    {state.label}
                                </SelectItem>
                            ))}
                        </SelectGroup>
                    </SelectContent>
                </Select>
                <SchoolSearch 
                    onSelect={selectLocation} 
                />
            </div>
            <Map 
                selectedState={selectedState} 
                selectedLocation={selectedLocation} 
            />
        </main>
    );
}
