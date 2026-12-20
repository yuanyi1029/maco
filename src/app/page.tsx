"use client";

import Map from "./map";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { MALAYSIA_CODE, states } from "@/data/states";
import { useState } from "react";

export default function Home() {
    const [selectedCode, setSelectedCode] = useState(MALAYSIA_CODE);
    const selectedState = states.find((state) => state.value === selectedCode) ?? states[0];

    return (
        <main className="relative h-dvh">
            <div className="absolute top-2.5 left-2.5 z-10">
                <Select
                    items={states}
                    value={selectedCode}
                    onValueChange={(value) => setSelectedCode(value ?? MALAYSIA_CODE)}
                >
                    <SelectTrigger className="w-[180px] bg-background">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                            {states.map((state) => (
                                <SelectItem key={state.value} value={state.value}>
                                    {state.label}
                                </SelectItem>
                            ))}
                        </SelectGroup>
                    </SelectContent>
                </Select>
            </div>
            <Map selectedState={selectedState} />
        </main>
    );
}
