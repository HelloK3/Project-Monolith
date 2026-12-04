"use client";

import { useState } from "react";
import MapLayer, { areaColors, type MapArea } from "@/components/MapLayer";

const areas: { area: MapArea; number: string; title: string; description: string }[] = [
	{
		area: "left",
		number: "01",
		title: "Offlane",
		description: "A long solo lane. Hold your ground, create pressure, and fight from the edge of the battlefield.",
	},
	{
		area: "mid",
		number: "02",
		title: "Mid Lane",
		description: "The shortest route between the bases. Control the center and reach either side of the map quickly.",
	},
	{
		area: "right",
		number: "03",
		title: "Duo Lane",
		description: "A carry and a support share this lane, working together to control their side of the map.",
	},
	{
		area: "jungle",
		number: "04",
		title: "Jungle",
		description: "Paths, camps and the river between the lanes. Junglers move through it to strike where they're least expected.",
	},
];

/**
 * The battlefield map with one card per lane. Hovering or focusing a card
 * previews its lane on the map; clicking or tapping pins it, so it stays lit
 * after the pointer leaves. Clicking the pinned card again unpins it.
 */
export default function BattlefieldSection() {
	const [hovered, setHovered] = useState<MapArea | null>(null);
	const [pinned, setPinned] = useState<MapArea | null>(null);
	// A preview wins over the pinned lane while it lasts.
	const active = hovered ?? pinned;

	// With nothing selected, every lane glows faintly so the layout reads at a glance.
	const lit: Partial<Record<MapArea, number>> = active
		? { [active]: 1 }
		: { left: 0.35, mid: 0.35, right: 0.35 };

	return (
		<section id="battlefield" className="scroll-mt-16 bg-[#0b0b0b] px-6 py-24 md:py-32">
			<div className="mx-auto max-w-7xl">
				<div className="mx-auto mb-16 max-w-3xl text-center">
					<p className="mb-4 text-sm uppercase tracking-[0.4em] text-gold-400">
						The Battlefield
					</p>

					<h2 className="text-4xl font-bold uppercase tracking-wider text-white md:text-6xl">
						One battlefield. Three lanes.
					</h2>

					<p className="mt-6 text-lg leading-8 text-white/60">
						Two teams fight across Monolith, a shared battlefield. Three lanes
						connect the opposing bases, while the jungle and the river create
						paths between them.
					</p>
				</div>

				<div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
					{/* Map */}
					<figure className="mx-auto w-full max-w-[560px]">
						<MapLayer
							lit={lit}
							mapOpacity={active ? 0.75 : 1}
							sizes="(max-width: 1024px) 90vw, 560px"
						/>
						<figcaption className="mt-4 text-center text-[10px] uppercase tracking-[0.3em] text-white/55">
							Monolith, from the in-game minimap · Bases at the top and bottom
						</figcaption>
					</figure>

					{/* Lane cards */}
					<div>
						<div className="grid gap-px bg-white/10 sm:grid-cols-2">
							{areas.map(({ area, number, title, description }) => {
								const isActive = active === area;
								const isPinned = pinned === area;

								return (
									<button
										key={area}
										type="button"
										aria-pressed={isPinned}
										onMouseEnter={() => setHovered(area)}
										onMouseLeave={() => setHovered(null)}
										onFocus={() => setHovered(area)}
										onBlur={() => setHovered(null)}
										onClick={() => setPinned(isPinned ? null : area)}
										className={`p-7 text-left transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-gold-400 md:p-8 ${
											isActive ? "bg-[#1c1c1c]" : "bg-[#111111]"
										}`}
									>
										<div className="flex items-center gap-4">
											<p className="flex items-center gap-3 text-sm tracking-[0.3em]" style={{ color: areaColors[area] }}>
												<span aria-hidden="true" className="size-2 rotate-45" style={{ backgroundColor: areaColors[area] }} />
												{number}
											</p>
											<span
												style={{ backgroundColor: areaColors[area] }}
												className={`h-px transition-all duration-300 ${
													isPinned ? "w-10" : "w-0"
												}`}
											/>
										</div>

										<h3 className="mt-4 text-3xl font-semibold uppercase tracking-wide text-white">
											{title}
										</h3>

										<p className="mt-4 leading-7 text-white/60">{description}</p>
									</button>
								);
							})}
						</div>

						<p className="mt-6 text-sm leading-6 text-white/55">
							The two halves of the map are symmetrical, so each team&apos;s
							offlane meets the other team&apos;s duo lane.
						</p>
					</div>
				</div>
			</div>
		</section>
	);
}
