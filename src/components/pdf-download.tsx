"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { DownloadIcon, RectangleHorizontalIcon, RectangleVerticalIcon, XIcon } from "lucide-react";
import PrintPreview from "@/components/print-preview";
import StateSelect from "@/components/state-select";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogFooter,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerFooter,
    DrawerTitle,
} from "@/components/ui/drawer";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { states } from "@/data/states";
import { useIsMobile } from "@/hooks/use-mobile";
import { createMapImage } from "@/lib/map-image";
import { createPrintLayout, getBestOrientation } from "@/lib/print-layout";
import type { TLocation } from "@/types/location";
import type { TPrintLayout, TOrientation } from "@/types/print-layout";

const TITLE = "Download map as PDF";

const saveFile = (blob: Blob, fileName: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
};

type TPreview = {
    layout: TPrintLayout;
    image: string;
    label: string;
};

type TPdfDownloadProps = {
    schools: TLocation[];
    selectedCode: number;
};

export default function PdfDownload({
    schools,
    selectedCode
}: TPdfDownloadProps) {
    const [open, setOpen] = useState(false);
    const [code, setCode] = useState(selectedCode);
    const [pickedOrientation, setPickedOrientation] = useState<TOrientation | null>(null);
    const [images, setImages] = useState<Record<string, string>>({});
    const [lastPreview, setLastPreview] = useState<TPreview | null>(null);
    const [failedKey, setFailedKey] = useState<string | null>(null);
    const [isPreparing, setIsPreparing] = useState(false);
    const downloadRef = useRef<symbol | null>(null);
    const isMobile = useIsMobile();

    const state = states.find(({ value }) => value === code) ?? states[0];
    const orientation = pickedOrientation ?? getBestOrientation(state);
    const layout = useMemo(
        () => open ? createPrintLayout({ state, orientation, schools }) : null,
        [open, state, orientation, schools]
    );
    const imageKey = `${code}-${orientation}`;
    const image = images[imageKey];
    const isFailed = !image && failedKey === imageKey;
    const isLoading = !image && !isFailed;
    const finishedPreview = layout && image
        ? { layout, image, label: `Preview of the ${state.label} map on one ${orientation} page` }
        : null;
    const preview = isFailed ? null : finishedPreview ?? lastPreview;

    useEffect(() => {
        if (!layout || image) {
            return;
        }

        const controller = new AbortController();

        createMapImage({ layout, code, signal: controller.signal })
            .then((newImage) => setImages((current) => ({ ...current, [imageKey]: newImage })))
            .catch((error) => {
                if (controller.signal.aborted) {
                    return;
                }

                console.error(error);
                setFailedKey(imageKey);
                toast.add({ type: "error", description: "Could not load the map. Please try again." });
            });

        return () => controller.abort();
    }, [layout, code, image, imageKey]);

    const changeOpen = (isOpen: boolean) => {
        downloadRef.current = null;
        setIsPreparing(false);
        setOpen(isOpen);
    };

    const openPopup = () => {
        setCode(selectedCode);
        setPickedOrientation(null);
        setFailedKey(null);
        setLastPreview(null);
        changeOpen(true);
    };

    const changeState = (newCode: number) => {
        setLastPreview(preview);
        setCode(newCode);
        setPickedOrientation(null);
    };

    const changeOrientation = (newOrientation: TOrientation) => {
        setLastPreview(preview);
        setPickedOrientation(newOrientation);
    };

    const download = async () => {
        if (!layout || !image) {
            return;
        }

        const current = Symbol();
        const fileName = `${state.label.toLowerCase().replaceAll(" ", "-")}.pdf`;
        downloadRef.current = current;
        setIsPreparing(true);

        try {
            const { createMapPdf } = await import("@/components/map-pdf");
            const blob = await createMapPdf(layout, image);

            if (downloadRef.current !== current) {
                return;
            }

            saveFile(blob, fileName);
            changeOpen(false);
            toast.add({ type: "success", description: `Downloaded ${fileName}` });
        } catch (error) {
            console.error(error);

            if (downloadRef.current === current) {
                setIsPreparing(false);
                toast.add({ type: "error", description: "Could not prepare the PDF. Please try again." });
            }
        }
    };

    const options = layout && (
        <>
            <div className="relative flex h-[min(280px,35dvh)] shrink-0 items-center justify-center rounded-lg bg-muted p-3">
                {preview && <PrintPreview {...preview} />}
                {isFailed && <p className="text-muted-foreground">Preview unavailable</p>}
                {isLoading && (
                    <div className="absolute inset-0 flex animate-in items-center justify-center rounded-lg bg-muted fill-mode-both fade-in-0 delay-300">
                        <Spinner className="size-6 text-muted-foreground" />
                    </div>
                )}
            </div>
            <div className="flex flex-col gap-3 md:flex-row md:gap-4">
                <div className="flex flex-1 flex-col gap-1.5">
                    <label htmlFor="pdf-state" className="font-medium">State</label>
                    <StateSelect
                        id="pdf-state"
                        value={code}
                        onChange={changeState}
                        className="w-full max-md:data-[size=default]:h-10"
                    />
                </div>
                <div className="flex flex-1 flex-col gap-1.5">
                    <span id="pdf-orientation" className="font-medium">Orientation</span>
                    <ToggleGroup
                        variant="outline"
                        aria-labelledby="pdf-orientation"
                        value={[orientation]}
                        onValueChange={([value]) => value && changeOrientation(value as TOrientation)}
                        className="w-full"
                    >
                        <ToggleGroupItem
                            value="portrait"
                            className="flex-1 font-normal aria-pressed:border-foreground max-md:h-10"
                        >
                            <RectangleVerticalIcon />
                            Portrait
                        </ToggleGroupItem>
                        <ToggleGroupItem
                            value="landscape"
                            className="flex-1 font-normal aria-pressed:border-foreground max-md:h-10"
                        >
                            <RectangleHorizontalIcon />
                            Landscape
                        </ToggleGroupItem>
                    </ToggleGroup>
                </div>
            </div>
        </>
    );

    const buttonLabel = isPreparing ? "Preparing PDF…" : isLoading ? "Loading map…" : "Download PDF";

    const downloadButton = (
        <Button
            onClick={download}
            disabled={isPreparing || !image}
            className="max-md:h-10"
        >
            <DownloadIcon />
            {buttonLabel}
        </Button>
    );

    return (
        <>
            <Button
                variant="outline"
                onClick={openPopup}
                disabled={schools.length === 0}
                aria-label={TITLE}
                className="bg-background font-normal hover:bg-background max-md:h-10"
            >
                <DownloadIcon className="text-muted-foreground" />
                <span className="max-md:hidden">Download PDF</span>
                <span className="md:hidden">PDF</span>
            </Button>
            {isMobile ? (
                <Drawer open={open} onOpenChange={changeOpen} showSwipeHandle>
                    <DrawerContent>
                        <div className="flex items-center justify-between py-1 pr-2 pl-4">
                            <DrawerTitle>{TITLE}</DrawerTitle>
                            <DrawerClose
                                render={<Button variant="ghost" size="icon-lg" aria-label="Close" />}
                            >
                                <XIcon />
                            </DrawerClose>
                        </div>
                        <div className="flex min-h-0 flex-col gap-3 overflow-y-auto px-4 pb-4">
                            {options}
                        </div>
                        <DrawerFooter>{downloadButton}</DrawerFooter>
                    </DrawerContent>
                </Drawer>
            ) : (
                <Dialog open={open} onOpenChange={changeOpen}>
                    <DialogContent className="sm:max-w-[560px]">
                        <DialogTitle>{TITLE}</DialogTitle>
                        {options}
                        <DialogFooter className="py-2.5">
                            <DialogClose render={<Button variant="outline" className="font-normal" />}>Cancel</DialogClose>
                            {downloadButton}
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            )}
        </>
    );
}
