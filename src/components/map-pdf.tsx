import { Document, Image, Page, pdf, Svg, Text } from "@react-pdf/renderer";
import { CREDIT, PAGE_STYLE, PIN } from "@/lib/print-layout";
import type { TPrintLayout } from "@/types/print-layout";

type TMapPdfProps = {
    layout: TPrintLayout;
    image: string;
    icon: string;
};

function MapPdf({
    layout,
    image,
    icon
}: TMapPdfProps) {
    const { width, height, map } = layout;

    return (
        <Document title={`${layout.title} map`}>
            <Page size={[width, height]} style={{ backgroundColor: "#FFFFFF" }}>
                {/* eslint-disable-next-line jsx-a11y/alt-text */}
                <Image
                    src={image}
                    style={{ position: "absolute", left: map.x, top: map.y, width: map.width, height: map.height }}
                />
                {layout.pins.map((pin) => (
                    // eslint-disable-next-line jsx-a11y/alt-text
                    <Image
                        key={pin.id}
                        src={icon}
                        style={{
                            position: "absolute",
                            left: pin.x - PIN.tipX * layout.pinScale,
                            top: pin.y - PIN.tipY * layout.pinScale,
                            width: PIN.width * layout.pinScale,
                            height: PIN.height * layout.pinScale,
                        }}
                    />
                ))}
                <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
                    <Text
                        x={layout.margin}
                        y={layout.titleBaseline}
                        fill={PAGE_STYLE.text}
                        style={{ fontFamily: "Helvetica-Bold", fontSize: PAGE_STYLE.titleSize }}
                    >
                        {layout.title}
                    </Text>
                    <Text
                        x={width - layout.margin}
                        y={layout.titleBaseline}
                        fill={PAGE_STYLE.mutedText}
                        textAnchor="end"
                        style={{ fontFamily: "Helvetica", fontSize: PAGE_STYLE.subtitleSize }}
                    >
                        {layout.subtitle}
                    </Text>
                    <Text
                        x={width - layout.margin}
                        y={height - layout.margin / 2}
                        fill={PAGE_STYLE.mutedText}
                        textAnchor="end"
                        style={{ fontFamily: "Helvetica", fontSize: PAGE_STYLE.creditSize }}
                    >
                        {CREDIT}
                    </Text>
                </Svg>
            </Page>
        </Document>
    );
}

const loadIcon = async () => {
    const response = await fetch(PIN.src);

    if (!response.ok) {
        throw new Error(`Could not load the pin: ${response.status}`);
    }

    return `data:image/svg+xml;base64,${btoa(await response.text())}`;
};

export const createMapPdf = async (layout: TPrintLayout, image: string) =>
    pdf(<MapPdf layout={layout} image={image} icon={await loadIcon()} />).toBlob();
