"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import DiamondRule from "@/components/DiamondRule";
import Glyph from "@/components/Glyph";
import HeroMonogram from "@/components/HeroMonogram";
import { traitIcon } from "@/data/ui-icons";

/** What the select screen needs about each hero; built on the server. */
export type HeroOption = {
	slug: string;
	name: string;
	role: string;
	/** Position in the full roster, so numbers stay put when filtering. */
	number: number;
	portrait?: string;
	background?: string;
	description?: string;
	traits: string[];
	ratings?: { label: string; value: number }[];
};

/**
 * The roster as a hero select screen, like the game's draft lobby: a wall of
 * portraits, with the hovered or focused hero shown large beside it.
 * Clicking a portrait opens that hero's page. On small screens there's no
 * hover, so the preview is hidden and each tile carries its own name.
 */
export default function HeroSelect({ heroes }: { heroes: HeroOption[] }) {
	const [selectedSlug, setSelectedSlug] = useState(heroes[0]?.slug);
	const selected = heroes.find((hero) => hero.slug === selectedSlug) ?? heroes[0];

	if (!selected) return null;

	return (
		<div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-12">
			{/* Preview */}
			<div className="hidden lg:block">
				<div className="sticky top-24 overflow-hidden border border-white/10 bg-[#111111]">
					<div className="relative aspect-[16/11]">
						{selected.background && (
							<Image
								key={selected.slug}
								src={selected.background}
								alt=""
								fill
								sizes="45vw"
								className="animate-[fade-in_400ms_ease-out] object-cover object-[65%_30%]"
							/>
						)}
						<div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-[#111111]/50 to-transparent" />

						<div className="absolute inset-x-0 bottom-0 p-8">
							<p className="flex items-center gap-3 text-xs uppercase tracking-[0.4em] text-gold-400 [text-shadow:0_1px_6px_rgb(0_0_0/0.9)]">
								<span className="size-1.5 rotate-45 bg-gold-400" />
								{selected.role}
							</p>
							<h2 className="mt-3 text-6xl font-bold uppercase leading-[0.9] tracking-wide text-white xl:text-7xl">
								{selected.name}
							</h2>
						</div>
					</div>

					<div className="px-8 pb-8">
						{selected.description && (
							<p className="line-clamp-3 text-sm leading-6 text-white/60">{selected.description}</p>
						)}

						{selected.traits.length > 0 && (
							<ul className="mt-6 flex flex-wrap gap-x-5 gap-y-3">
								{selected.traits.map((trait) => {
									const icon = traitIcon(trait);
									return (
										<li key={trait} className="flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-white/70">
											{icon && <Glyph src={icon} className="size-4 text-gold-400" />}
											{trait}
										</li>
									);
								})}
							</ul>
						)}

						{selected.ratings && (
							<>
								<DiamondRule className="mt-7" />
								<dl className="mt-6 grid grid-cols-2 gap-x-8 gap-y-4">
									{selected.ratings.map((rating) => (
										<div key={rating.label}>
											<dt className="text-[10px] uppercase tracking-[0.25em] text-white/55">{rating.label}</dt>
											<dd className="mt-2 flex gap-1" aria-label={`${rating.value} out of 10`}>
												{Array.from({ length: 10 }, (_, index) => (
													<span
														key={index}
														className={`h-1 flex-1 ${index < rating.value ? "bg-gold-400" : "bg-white/10"}`}
													/>
												))}
											</dd>
										</div>
									))}
								</dl>
							</>
						)}

						<Link
							href={`/heroes/${selected.slug}`}
							className="mt-8 flex items-center justify-center bg-gold-400 px-6 py-4 text-xs font-semibold uppercase tracking-[0.35em] text-black transition-colors hover:bg-gold-300"
						>
							Select {selected.name}
						</Link>
					</div>
				</div>
			</div>

			{/* Portrait wall */}
			<ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-5">
				{heroes.map((hero) => {
					const isSelected = hero.slug === selected.slug;

					return (
						<li key={hero.slug}>
							<Link
								href={`/heroes/${hero.slug}`}
								onMouseEnter={() => setSelectedSlug(hero.slug)}
								onFocus={() => setSelectedSlug(hero.slug)}
								className={`group relative block aspect-square overflow-hidden border bg-[#111111] outline-none transition-[border-color,box-shadow] duration-200 ${
									isSelected
										? "border-white/10 lg:border-gold-400 lg:shadow-[0_0_0_1px_var(--color-gold-400),0_0_24px_rgb(219_189_104/0.35)]"
										: "border-white/10 hover:border-white/40"
								}`}
							>
								{hero.portrait ? (
									<Image
										src={hero.portrait}
										alt=""
										fill
										sizes="(max-width: 640px) 33vw, (max-width: 1024px) 25vw, 11vw"
										className={`object-cover transition-[transform,filter] duration-500 group-hover:scale-105 ${
											isSelected ? "" : "lg:brightness-75 lg:saturate-[0.85]"
										}`}
									/>
								) : (
									<HeroMonogram name={hero.name} />
								)}

								<div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent lg:opacity-0 lg:transition-opacity lg:group-hover:opacity-100 lg:group-focus-visible:opacity-100" />

								<span className="absolute right-2 top-1.5 text-[9px] tracking-[0.2em] text-white/55">
									{String(hero.number).padStart(2, "0")}
								</span>

								<span className="absolute inset-x-2 bottom-2 line-clamp-2 text-[11px] font-semibold leading-tight uppercase tracking-[0.15em] text-white lg:opacity-0 lg:transition-opacity lg:group-hover:opacity-100 lg:group-focus-visible:opacity-100">
									{hero.name}
								</span>

								{/* Corner ticks, like the selection brackets in the draft lobby */}
								{isSelected && (
									<span aria-hidden="true" className="hidden lg:block">
										<span className="absolute left-1 top-1 size-2.5 border-l border-t border-gold-300" />
										<span className="absolute right-1 top-1 size-2.5 border-r border-t border-gold-300" />
										<span className="absolute bottom-1 left-1 size-2.5 border-b border-l border-gold-300" />
										<span className="absolute bottom-1 right-1 size-2.5 border-b border-r border-gold-300" />
									</span>
								)}
							</Link>
						</li>
					);
				})}
			</ul>
		</div>
	);
}
