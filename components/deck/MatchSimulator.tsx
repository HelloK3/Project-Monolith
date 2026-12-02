"use client";

import Image from "next/image";
import { useState } from "react";
import GameCard from "@/components/GameCard";
import Glyph from "@/components/Glyph";
import type { Card } from "@/data/card-types";
import {
	attributeInfo,
	attributeNames,
	canEquip,
	cardSlots,
	freePoints,
	goldCost,
	maxAttributePoints,
	noPoints,
	pointCost,
	totalPoints,
	totalStats,
	type AttributeName,
	type AttributePoints,
} from "@/data/deck";
import { attributeIcon, statIcon } from "@/data/ui-icons";

/**
 * A practice version of the in-match card screen: buy attribute points, then
 * equip up to three cards from the deck whose costs those points cover.
 * Cards you can afford are raised with a blue glow, as the game does.
 */
export default function MatchSimulator({ deckCards }: { deckCards: Card[] }) {
	const [purchased, setPurchased] = useState<AttributePoints>(noPoints);
	const [equippedSlugs, setEquippedSlugs] = useState<string[]>([]);

	// A card removed from the deck can't stay equipped.
	const equipped = equippedSlugs.flatMap((slug) => deckCards.filter((card) => card.slug === slug));
	const free = freePoints(purchased, equipped);
	const hand = deckCards.filter((card) => !equipped.includes(card)).sort((a, b) => totalPoints(a) - totalPoints(b));
	const stats = totalStats(equipped);
	const goldSpent = equipped.reduce((sum, card) => sum + goldCost(card), 0);

	function buy(name: AttributeName, change: number) {
		setPurchased((points) => {
			// Can't sell points that equipped cards are using.
			const used = points[name] - free[name];
			const next = Math.min(Math.max(points[name] + change, used, 0), maxAttributePoints);
			return { ...points, [name]: next };
		});
	}

	function equip(card: Card) {
		if (canEquip(card, free, equipped.length)) setEquippedSlugs([...equipped.map((c) => c.slug), card.slug]);
	}

	function unequip(card: Card) {
		setEquippedSlugs(equipped.filter((c) => c !== card).map((c) => c.slug));
	}

	return (
		<section aria-labelledby="simulator-heading" className="mt-24 border-t border-white/10 pt-16">
			<div className="mb-10 flex flex-wrap items-end justify-between gap-6">
				<div className="max-w-2xl">
					<p className="mb-3 text-sm uppercase tracking-[0.4em] text-gold-400">03 · In the match</p>
					<h2 id="simulator-heading" className="text-5xl font-bold uppercase tracking-wide md:text-6xl">
						Try the deck.
					</h2>
					<p className="mt-5 text-base leading-7 text-white/55">
						In a match you spend gold on attribute points, up to {maxAttributePoints} in each. Equipping a
						card assigns the points it costs, and you have {cardSlots} card slots. Unequip a card to get
						its points back.
					</p>
				</div>
				<button
					type="button"
					onClick={() => {
						setPurchased(noPoints);
						setEquippedSlugs([]);
					}}
					className="border border-white/15 px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-white/70 transition-colors hover:border-white/40 hover:text-white"
				>
					Reset match
				</button>
			</div>

			{deckCards.length === 0 ? (
				<p className="border border-dashed border-white/15 px-6 py-12 text-center text-sm uppercase tracking-[0.25em] text-white/45">
					Add cards to your deck to try it here
				</p>
			) : (
				<div className="grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
					{/* Attributes, laid out like the game's attribute column */}
					<div className="space-y-3">
						{attributeNames.map((name) => {
							const info = attributeInfo[name];
							return (
								<div key={name} className="border border-white/10 bg-[#111111] p-5">
									<div className="flex items-center gap-3">
										<Image src={attributeIcon(name)!} alt="" width={36} height={36} className="size-9" />
										<div>
											<p className="font-display text-2xl font-semibold uppercase tracking-wide" style={{ color: info.color }}>
												{name}
											</p>
											<p className="text-[10px] uppercase tracking-[0.2em] text-white/50">{info.raises}</p>
										</div>
									</div>

									<div className="mt-4 flex items-center justify-between gap-3">
										<button
											type="button"
											aria-label={`Sell a ${name} point`}
											onClick={() => buy(name, -1)}
											disabled={purchased[name] - free[name] >= purchased[name]}
											className="flex size-9 items-center justify-center border border-white/15 text-lg text-white/70 transition-colors hover:border-white/40 hover:text-white disabled:opacity-30"
										>
											−
										</button>
										<p className="text-center" aria-live="polite">
											<span className="text-3xl font-light text-white">{free[name]}</span>
											<span className="text-white/45"> / {purchased[name]}</span>
											<span className="block text-[9px] uppercase tracking-[0.25em] text-white/45">free / bought</span>
										</p>
										<button
											type="button"
											aria-label={`Buy a ${name} point`}
											onClick={() => buy(name, 1)}
											disabled={purchased[name] >= maxAttributePoints}
											className="flex size-9 items-center justify-center border text-lg transition-colors disabled:opacity-30"
											style={{ borderColor: `${info.color}99`, color: info.color }}
										>
											+
										</button>
									</div>

									{/* Pips: bought points filled, the ones in use by cards dimmed */}
									<div className="mt-4 grid grid-cols-[repeat(25,minmax(0,1fr))] gap-[2px]" aria-hidden="true">
										{Array.from({ length: maxAttributePoints }, (_, index) => (
											<span
												key={index}
												className="h-1.5"
												style={{
													backgroundColor:
														index < purchased[name] - free[name]
															? `${info.color}66`
															: index < purchased[name]
																? info.color
																: "rgb(255 255 255 / 0.08)",
												}}
											/>
										))}
									</div>
								</div>
							);
						})}
					</div>

					<div className="min-w-0">
						{/* Card slots */}
						<p className="mb-4 text-[10px] uppercase tracking-[0.3em] text-white/50">Equipped · click to unequip</p>
						<div className="grid grid-cols-3 gap-4 sm:gap-6 md:max-w-xl">
							{Array.from({ length: cardSlots }, (_, index) => {
								const card = equipped[index];
								return card ? (
									<button
										key={card.slug}
										type="button"
										onClick={() => unequip(card)}
										aria-label={`Unequip ${card.name}`}
										className="block transition-transform duration-300 hover:-translate-y-1"
									>
										<GameCard card={card} sizes="200px" />
									</button>
								) : (
									<div
										key={`empty-${index}`}
										className="flex aspect-[16/25] items-center justify-center border border-dashed border-white/20 text-[10px] uppercase tracking-[0.25em] text-white/35"
									>
										Slot {index + 1}
									</div>
								);
							})}
						</div>

						{/* Totals */}
						<div className="mt-6 flex min-h-8 flex-wrap gap-x-6 gap-y-2">
							{stats.map((stat) => {
								const icon = statIcon(stat.label);
								return (
									<span key={stat.label} className="flex items-center gap-2 text-sm text-white/70">
										{icon && <Glyph src={icon} className="size-4 text-white/60" />}
										<span className="font-semibold text-white">+{stat.value}</span> {stat.label}
									</span>
								);
							})}
							{goldSpent > 0 && (
								<span className="flex items-center gap-2 text-sm text-white/70">
									<Image src={attributeIcon("Gold")!} alt="" width={16} height={16} className="size-4" />
									<span className="font-semibold text-white">{goldSpent}</span> gold spent
								</span>
							)}
						</div>

						{/* The hand */}
						<p className="mb-4 mt-10 text-[10px] uppercase tracking-[0.3em] text-white/50">
							Your deck · raised cards can be equipped
						</p>
						<ul className="grid grid-cols-3 gap-x-4 gap-y-8 sm:grid-cols-4 xl:grid-cols-6">
							{hand.map((card) => {
								const ready = canEquip(card, free, equipped.length);
								const cost = pointCost(card);
								const missing = attributeNames
									.filter((name) => cost[name] > free[name])
									.map((name) => `${cost[name] - free[name]} ${name}`);
								return (
									<li key={card.slug}>
										<button
											type="button"
											onClick={() => equip(card)}
											disabled={!ready}
											aria-label={`Equip ${card.name}`}
											className={`block w-full transition-[transform,filter,opacity] duration-300 ${
												ready
													? "-translate-y-2 [filter:drop-shadow(0_0_12px_rgb(80_170_255/0.65))] hover:-translate-y-3"
													: "cursor-not-allowed opacity-45"
											}`}
										>
											<GameCard card={card} sizes="160px" />
										</button>
										<p className="mt-2 text-center text-[10px] uppercase tracking-[0.15em] text-white/50">
											{ready
												? "Ready"
												: equipped.length >= cardSlots
													? "Slots full"
													: `Needs ${missing.join(", ")}`}
										</p>
									</li>
								);
							})}
						</ul>
					</div>
				</div>
			)}
		</section>
	);
}
