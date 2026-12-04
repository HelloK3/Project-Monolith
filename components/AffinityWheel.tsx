"use client";

import Link from "next/link";
import { useState } from "react";
import GameCard from "@/components/GameCard";
import Glyph from "@/components/Glyph";
import { Fan } from "@/components/ImageFan";
import type { AffinitySlug, Card } from "@/data/card-types";
import { affinityIcon } from "@/data/ui-icons";

export type AffinityEntry = {
	slug: AffinitySlug;
	name: string;
	color: string;
	trait: string;
	description: string;
	/** How many cards the affinity has. */
	count: number;
	cards: Card[];
};

/** Position on the ring, as a percentage of the wheel, starting at the top and going clockwise. */
function point(index: number, total: number, radius: number) {
	const angle = (index / total) * Math.PI * 2 - Math.PI / 2;
	return { x: 50 + radius * Math.cos(angle), y: 50 + radius * Math.sin(angle) };
}

/**
 * The affinities on a ring, in the order of the lore's cycle, with arrows
 * showing which leads to which. Clicking or choosing one with the keyboard
 * shows its card trait, a hand of its cards and a link to start a deck with
 * it. Hover only highlights, so the deck link can't change on the way to it.
 */
export default function AffinityWheel({ entries }: { entries: AffinityEntry[] }) {
	const [selectedSlug, setSelectedSlug] = useState(entries[0].slug);
	const selected = entries.find((entry) => entry.slug === selectedSlug) ?? entries[0];
	const total = entries.length;

	return (
		<div className="grid items-center gap-14 lg:grid-cols-[minmax(0,460px)_minmax(0,1fr)] lg:gap-20">
			{/* The wheel */}
			<div className="relative mx-auto aspect-square w-full max-w-[460px]">
				<svg viewBox="0 0 100 100" aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
					<circle cx="50" cy="50" r="38" fill="none" stroke="rgb(255 255 255 / 0.12)" strokeWidth="0.3" />
					<circle cx="50" cy="50" r="38" fill="none" stroke="rgb(219 189 104 / 0.25)" strokeWidth="0.3" strokeDasharray="0.6 2.4" />
					{/* A chevron halfway between each pair, pointing along the cycle */}
					{entries.map((_, index) => {
						const mid = point(index + 0.5, total, 38);
						const angle = ((index + 0.5) / total) * 360;
						return (
							<path
								key={index}
								d="M -1.2 -1.6 L 0.8 0 L -1.2 1.6"
								fill="none"
								stroke="rgb(219 189 104 / 0.8)"
								strokeWidth="0.5"
								transform={`translate(${mid.x} ${mid.y}) rotate(${angle})`}
							/>
						);
					})}
				</svg>

				{/* Centre: the chosen affinity */}
				<div className="absolute inset-[27%] flex flex-col items-center justify-center rounded-full text-center">
					<div
						aria-hidden="true"
						className="absolute inset-0 rounded-full opacity-40 blur-2xl transition-colors duration-500"
						style={{ backgroundColor: selected.color }}
					/>
					<Glyph
						key={selected.slug}
						src={affinityIcon(selected.slug)}
						className="relative size-[38%] animate-[fade-in_400ms_ease-out]"
						style={{ color: selected.color }}
					/>
					<p className="relative mt-2 font-display text-2xl font-bold uppercase tracking-wider text-white">
						{selected.name}
					</p>
					<p className="relative text-[10px] uppercase tracking-[0.25em] text-white/55">{selected.count} cards</p>
				</div>

				{/* The five affinities */}
				<div role="group" aria-label="Choose an affinity">
					{entries.map((entry, index) => {
						const { x, y } = point(index, total, 38);
						const isSelected = entry.slug === selected.slug;
						return (
							<button
								key={entry.slug}
								type="button"
								aria-pressed={isSelected}
								onClick={() => setSelectedSlug(entry.slug)}
								className="group absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2 outline-none"
								style={{ left: `${x}%`, top: `${y}%` }}
							>
								<span
									className={`flex size-14 rotate-45 items-center justify-center border bg-[#111111] transition-[border-color,box-shadow,transform] duration-300 group-focus-visible:outline group-focus-visible:outline-1 group-focus-visible:outline-offset-4 group-focus-visible:outline-white sm:size-16 ${
										isSelected ? "scale-110" : "border-white/20 group-hover:border-white/50"
									}`}
									style={
										isSelected
											? { borderColor: entry.color, boxShadow: `0 0 24px ${entry.color}66, inset 0 0 16px ${entry.color}33` }
											: undefined
									}
								>
									<Glyph src={affinityIcon(entry.slug)} className="size-7 -rotate-45 sm:size-8" style={{ color: entry.color }} />
								</span>
								<span
									className={`text-[11px] uppercase tracking-[0.25em] transition-colors ${
										isSelected ? "text-white" : "text-white/50 group-hover:text-white/80"
									}`}
								>
									{entry.name}
								</span>
							</button>
						);
					})}
				</div>
			</div>

			{/* Details */}
			<div className="min-w-0">
				<div key={selected.slug} className="animate-[fade-in_400ms_ease-out]">
					<p className="flex items-center gap-3 text-xs uppercase tracking-[0.4em]" style={{ color: selected.color }}>
						<span className="size-1.5 rotate-45" style={{ backgroundColor: selected.color }} />
						{selected.name} trait
					</p>
					<h3 className="mt-3 text-5xl font-bold uppercase tracking-wide text-white md:text-6xl">{selected.trait}</h3>
					<p className="mt-5 max-w-xl text-base leading-7 text-white/60 md:text-lg md:leading-8">{selected.description}</p>
				</div>

				{/* A hand of the affinity's cards */}
				<div className="relative mx-auto mt-6 aspect-[2/1] w-full max-w-[460px] lg:mx-0">
					<Fan
						key={selected.slug}
						spread="always"
						itemClassName="w-[28%]"
						items={selected.cards.map((card) => ({
							key: card.slug,
							content: <GameCard card={card} sizes="140px" className="drop-shadow-[0_12px_20px_rgb(0_0_0/0.7)]" />,
						}))}
					/>
				</div>

				<div className="mt-10 flex flex-wrap gap-3">
					<Link
						href={`/deck?affinities=${selected.slug}`}
						className="bg-gold-400 px-7 py-4 text-xs font-semibold uppercase tracking-[0.3em] text-black transition-colors hover:bg-gold-300"
					>
						Build {/^[aeiou]/i.test(selected.name) ? "an" : "a"} {selected.name} deck
					</Link>
					<Link
						href={`/cards?affinity=${selected.slug}`}
						className="border border-white/15 px-7 py-4 text-xs font-semibold uppercase tracking-[0.3em] text-white/75 transition-colors hover:border-white/40 hover:text-white"
					>
						Browse {selected.name} cards
					</Link>
				</div>
			</div>
		</div>
	);
}
