"use client";

import { useEffect, useState } from "react";
import { ArrowLeftIcon, MapPinIcon, SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Command,
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerTitle,
} from "@/components/ui/drawer";
import { states } from "@/data/states";
import { useIsMobile } from "@/hooks/use-mobile";
import type { TLocation } from "@/types/location";

type TLocationFeature = {
    properties: Omit<TLocation, "coordinates">;
    geometry: { coordinates: TLocation["coordinates"] };
};

const loadSchools = async (): Promise<TLocation[]> => {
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

const getStateLabel = (code: number) =>
    states.find((state) => state.value === code)?.label ?? "";

const countLabel = (count: number) => `${count} ${count === 1 ? "school" : "schools"}`;

type TSchoolSearchProps = {
    onSelect: (school: TLocation) => void;
};

export default function SchoolSearch({ 
    onSelect 
}: TSchoolSearchProps) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [schools, setSchools] = useState<TLocation[]>([]);
    const isMobile = useIsMobile();

    useEffect(() => {
        loadSchools().then(setSchools).catch(console.error);
    }, []);

    const trimmedQuery = query.trim().toLowerCase();
    const hasQuery = trimmedQuery.length > 0;

    const matches = schools
        .map((school) => ({
            ...school,
            stateLabel: getStateLabel(school.code_state),
            matchStart: school.name.toLowerCase().indexOf(trimmedQuery),
        }))
        .filter((school) => hasQuery && school.matchStart >= 0)
        .sort((a, b) => a.stateLabel.localeCompare(b.stateLabel) || a.name.localeCompare(b.name));

    const stateLabels = [...new Set(matches.map((school) => school.stateLabel))];
    
    const groups = stateLabels.map((stateLabel) => ({
        stateLabel,
        schools: matches.filter((school) => school.stateLabel === stateLabel),
    }));

    const openSearch = () => {
        setQuery("");
        setOpen(true);
    };

    const selectSchool = (school: TLocation) => {
        setOpen(false);
        onSelect(school);
    };

    const searchBody = (
        <Command shouldFilter={false} className="rounded-none! p-0">
            <CommandInput value={query} onValueChange={setQuery} placeholder="Search by school name" />
            <CommandList className="max-h-none flex-1 md:max-h-[420px] md:flex-none">
                {!hasQuery && (
                    <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
                        <p className="font-semibold">Find a school</p>
                        <p className="max-w-xs text-muted-foreground">
                            Search all {schools.length} schools and organizations we have supported.
                        </p>
                    </div>
                )}
                {hasQuery && (
                    <CommandEmpty className="flex flex-col items-center gap-1 px-4 py-8">
                        <p className="font-semibold">No schools match “{query.trim()}”</p>
                        <p className="text-muted-foreground">Check the spelling, or try part of the name.</p>
                    </CommandEmpty>
                )}
                {groups.map((group) => (
                    <CommandGroup key={group.stateLabel} heading={group.stateLabel}>
                        {group.schools.map((school) => (
                            <CommandItem
                                key={school.id}
                                value={String(school.id)}
                                onSelect={() => selectSchool(school)}
                                className="min-h-12 md:min-h-9"
                            >
                                <MapPinIcon className="text-red-500!" />
                                <span className="flex-1">
                                    {school.name.slice(0, school.matchStart)}
                                    <b className="font-semibold">
                                        {school.name.slice(school.matchStart, school.matchStart + trimmedQuery.length)}
                                    </b>
                                    {school.name.slice(school.matchStart + trimmedQuery.length)}
                                </span>
                            </CommandItem>
                        ))}
                    </CommandGroup>
                ))}
            </CommandList>
            <div className="border-t px-4 py-2 text-xs text-muted-foreground">
                {countLabel(hasQuery ? matches.length : schools.length)}
            </div>
        </Command>
    );

    if (isMobile) {
        return (
            <>
                <Button
                    variant="outline"
                    onClick={openSearch}
                    disabled={schools.length === 0}
                    className="h-10 w-full justify-start bg-background font-normal text-muted-foreground shadow-md hover:bg-background hover:text-muted-foreground"
                >
                    <SearchIcon />
                    Search schools
                </Button>
                <Drawer open={open} onOpenChange={setOpen} showSwipeHandle>
                    <DrawerContent className="h-dvh data-[swipe-axis=y]:[--drawer-content-max-height:100dvh]">
                        <DrawerTitle className="sr-only">Search schools</DrawerTitle>
                        <div className="flex min-h-0 flex-1 flex-col">
                            <div className="px-1 pt-1">
                                <DrawerClose
                                    render={<Button variant="ghost" size="icon-lg" aria-label="Back to map" />}
                                >
                                    <ArrowLeftIcon />
                                </DrawerClose>
                            </div>
                            {searchBody}
                        </div>
                    </DrawerContent>
                </Drawer>
            </>
        );
    }

    return (
        <>
            <Button
                variant="outline"
                onClick={openSearch}
                disabled={schools.length === 0}
                className="w-[260px] justify-start bg-background font-normal text-muted-foreground hover:bg-background hover:text-muted-foreground"
            >
                <SearchIcon />
                Search schools…
            </Button>
            <CommandDialog
                open={open}
                onOpenChange={setOpen}
                title="Search schools"
                description="Search schools and organizations by name"
                className="sm:max-w-[560px]"
            >
                {searchBody}
            </CommandDialog>
        </>
    );
}
