"use client";

import Map from "./map";
import PdfDownload from "@/components/pdf-download";
import SchoolSearch from "@/components/school-search";
import StateSelect from "@/components/state-select";
import { MALAYSIA_CODE, states } from "@/data/states";
import { loadSchools } from "@/lib/geojson";
import type { TLocation } from "@/types/location";
import { useEffect, useState } from "react";

export default function Home() {
    const [schools, setSchools] = useState<TLocation[]>([]);
    const [selectedCode, setSelectedCode] = useState(MALAYSIA_CODE);
    const [selectedLocation, setSelectedLocation] = useState<TLocation | null>(null);
    const selectedState = states.find((state) => state.value === selectedCode) ?? states[0];

    useEffect(() => {
        loadSchools().then(setSchools).catch(console.error);
    }, []);

    const selectState = (code: number) => {
        setSelectedCode(code);
        setSelectedLocation(null);
    };

    const selectLocation = (location: TLocation) => {
        setSelectedCode(location.code_state);
        setSelectedLocation(location);
    };

    return (
        <main className="relative h-dvh">
            <div className="absolute top-2.5 right-2.5 left-2.5 z-10 flex flex-wrap items-start gap-2 md:right-auto">
                <StateSelect
                    value={selectedCode}
                    onChange={selectState}
                    className="w-[150px] bg-background max-md:data-[size=default]:h-10 md:w-[180px]"
                />
                <div className="max-md:order-first max-md:w-full">
                    <SchoolSearch
                        schools={schools}
                        onSelect={selectLocation}
                    />
                </div>
                <PdfDownload
                    schools={schools}
                    selectedCode={selectedCode}
                />
            </div>
            <Map 
                selectedState={selectedState} 
                selectedLocation={selectedLocation} 
            />
        </main>
    );
}
