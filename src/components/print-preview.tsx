import { CREDIT, PAGE_STYLE, PIN } from "@/lib/print-layout";
import type { TPrintLayout } from "@/types/print-layout";

type TPrintPreviewProps = {
    layout: TPrintLayout;
    image: string;
    label: string;
};

export default function PrintPreview({
    layout,
    image,
    label
}: TPrintPreviewProps) {
    const { width, height, map } = layout;

    return (
        <svg
            role="img"
            aria-label={label}
            viewBox={`0 0 ${width} ${height}`}
            className="max-h-full max-w-full bg-white shadow-sm ring-1 ring-foreground/15"
        >
            <text
                x={layout.margin}
                y={layout.titleBaseline}
                fill={PAGE_STYLE.text}
                fontSize={PAGE_STYLE.titleSize}
                fontWeight={700}
            >
                {layout.title}
            </text>
            <text
                x={width - layout.margin}
                y={layout.titleBaseline}
                fill={PAGE_STYLE.mutedText}
                fontSize={PAGE_STYLE.subtitleSize}
                textAnchor="end"
            >
                {layout.subtitle}
            </text>
            <image
                href={image}
                x={map.x}
                y={map.y}
                width={map.width}
                height={map.height}
            />
            {layout.pins.map((pin) => (
                <image
                    key={pin.id}
                    href={PIN.src}
                    x={pin.x - PIN.tipX * layout.pinScale}
                    y={pin.y - PIN.tipY * layout.pinScale}
                    width={PIN.width * layout.pinScale}
                    height={PIN.height * layout.pinScale}
                />
            ))}
            <text
                x={width - layout.margin}
                y={height - layout.margin / 2}
                fill={PAGE_STYLE.mutedText}
                textAnchor="end"
                fontSize={PAGE_STYLE.creditSize}
            >
                {CREDIT}
            </text>
        </svg>
    );
}
