import Image from "next/image";

/** Areas of the Monolith map that have a highlight mask. */
export type MapArea = "left" | "mid" | "right" | "jungle";

export const mapAreas: MapArea[] = ["left", "mid", "right", "jungle"];

type MapLayerProps = {
	/** Areas to light up, and how strongly (0 to 1). */
	lit: Partial<Record<MapArea, number>>;
	/** Opacity of the map underneath. */
	mapOpacity?: number;
	sizes: string;
	className?: string;
};

/**
 * The in-game minimap with glowing overlays. Each overlay is a flat amber
 * layer cut to shape by a mask image (built by scripts/home-map-masks.py from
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
					className="absolute inset-0 transition-opacity duration-500 [filter:drop-shadow(0_0_6px_rgb(251_191_36/0.7))]"
					style={{ opacity: lit[area] ?? 0 }}
				>
					<div
						className={`absolute inset-0 ${area === "jungle" ? "bg-amber-400/25" : "bg-amber-400"}`}
						style={{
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
