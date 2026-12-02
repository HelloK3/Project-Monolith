import Image from "next/image";

/** Areas of the Monolith map that have a highlight mask. */
export type MapArea = "left" | "mid" | "right" | "jungle";

export const mapAreas: MapArea[] = ["left", "mid", "right", "jungle"];

/** One color per area, so each lane reads as its own route on the map. */
export const areaColors: Record<MapArea, string> = {
	left: "#e8604f", // Offlane: ember red
	mid: "#dbbd68", // Mid lane: Paragon gold
	right: "#4fa3f0", // Duo lane: sky blue
	jungle: "#5fcf7a", // Jungle: green
};

type MapLayerProps = {
	/** Areas to light up, and how strongly (0 to 1). */
	lit: Partial<Record<MapArea, number>>;
	/** Opacity of the map underneath. */
	mapOpacity?: number;
	sizes: string;
	className?: string;
};

/**
 * The in-game minimap with glowing overlays. Each overlay is a flat layer in
 * its area's color, cut to shape by a mask image (built by scripts/home-map-masks.py from
 * the minimap's own colours), so the glow follows the lanes exactly. The
 * drop-shadow sits on a wrapper because a mask also clips its own filter.
 */
export default function MapLayer({ lit, mapOpacity = 1, sizes, className = "" }: MapLayerProps) {
	return (
		<div className={`relative aspect-square ${className}`}>
			<Image
				src="/images/home/map.webp"
				alt=""
				fill
				sizes={sizes}
				className="object-contain transition-opacity duration-500"
				style={{ opacity: mapOpacity }}
			/>

			{mapAreas.map((area) => (
				<div
					key={area}
					aria-hidden="true"
					className="absolute inset-0 transition-opacity duration-500"
					style={{
						opacity: lit[area] ?? 0,
						filter: `drop-shadow(0 0 6px color-mix(in srgb, ${areaColors[area]} 70%, transparent))`,
					}}
				>
					<div
						className="absolute inset-0"
						style={{
							// The jungle covers a large area, so it's a faint wash rather than a solid fill.
							backgroundColor:
								area === "jungle" ? `color-mix(in srgb, ${areaColors.jungle} 28%, transparent)` : areaColors[area],
							maskImage: `url(/images/home/map-${area}.png)`,
							WebkitMaskImage: `url(/images/home/map-${area}.png)`,
							maskSize: "100% 100%",
							WebkitMaskSize: "100% 100%",
						}}
					/>
				</div>
			))}
		</div>
	);
}
