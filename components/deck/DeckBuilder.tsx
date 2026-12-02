"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";
import GameCard from "@/components/GameCard";
import Glyph from "@/components/Glyph";
import MatchSimulator from "@/components/deck/MatchSimulator";
import { affinities, getAffinity, type Card } from "@/data/card-types";
import {
	cannotAdd,
	deckFromParams,
	deckProblems,
	deckToQuery,
	emptyDeck,
	goldCost,
	maxDeckSize,
	pointCost,
	stage,
	stages,
	toggleAffinity,
	totalPoints,
	attributeNames,
	type Deck,
} from "@/data/deck";
import { affinityIcon, attributeIcon } from "@/data/ui-icons";

export type HeroChoice = { slug: string; name: string; portrait?: string };

type DeckBuilderProps = {
	cards: Card[];
	heroes: HeroChoice[];
};

/**
 * The deck builder. The URL is the single source of truth for the deck:
 * every change is written back with history.replaceState, which Next.js
 * syncs into useSearchParams, so the page re-renders from the new URL. That
 * makes every deck a shareable link with no extra state to keep in step.
 */
export default function DeckBuilder({ cards, heroes }: DeckBuilderProps) {
	const searchParams = useSearchParams();
	const cardsBySlug = useMemo(() => new Map(cards.map((card) => [card.slug, card])), [cards]);
	const heroSlugs = useMemo(() => new Set(heroes.map((hero) => hero.slug)), [heroes]);
	const deck = useMemo(
		() => deckFromParams(new URLSearchParams(searchParams.toString()), cardsBySlug, heroSlugs),
		[searchParams, cardsBySlug, heroSlugs],
	);

	const [stageFilter, setStageFilter] = useState<(typeof stages)[number] | null>(null);
	const [copied, setCopied] = useState(false);

	function save(next: Deck) {
		const query = deckToQuery(next);
		window.history.replaceState(null, "", query ? `/deck?${query}` : "/deck");
	}

	function toggleCard(card: Card) {
		if (deck.cards.includes(card.slug)) {
			save({ ...deck, cards: deck.cards.filter((slug) => slug !== card.slug) });
		} else if (!cannotAdd(deck, card)) {
			save({ ...deck, cards: [...deck.cards, card.slug] });
		}
	}

	async function copyLink() {
		try {
			await navigator.clipboard.writeText(window.location.href);
			setCopied(true);
			setTimeout(() => setCopied(false), 2000);
		} catch {
			// Clipboard access can be refused; the address bar still has the link.
		}
	}

	const deckCards = deck.cards.flatMap((slug) => cardsBySlug.get(slug) ?? []);
	const pool = cards
		.filter((card) => deck.affinities.includes(card.affinity))
		.filter((card) => !stageFilter || stage(card) === stageFilter)
		.sort((a, b) => totalPoints(a) - totalPoints(b) || a.name.localeCompare(b.name));
	const hero = heroes.find((h) => h.slug === deck.hero);
	const problems = deckProblems(deck);

	return (
		<div>
			<div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px] xl:gap-14">
				{/* Left: affinities and the card pool */}
				<div className="min-w-0">
					<Step number="01" title="Choose two affinities">
						<p className="mb-5 max-w-2xl text-sm leading-6 text-white/55">
							Every deck has two affinities, and only their cards can go in it.
							Each affinity has its own playstyle.
						</p>
						<div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
							{affinities.map((affinity) => {
								const chosen = deck.affinities.includes(affinity.slug);
								return (
									<button
										key={affinity.slug}
										type="button"
										aria-pressed={chosen}
										onClick={() => save(toggleAffinity(deck, affinity.slug, cardsBySlug))}
										className={`flex items-center gap-3 border px-4 py-3 text-left text-xs uppercase tracking-[0.25em] transition-colors ${
											chosen ? "bg-white/[0.06] text-white" : "border-white/10 text-white/55 hover:border-white/30 hover:text-white"
										}`}
										style={chosen ? { borderColor: affinity.color, boxShadow: `inset 0 0 24px ${affinity.color}26` } : undefined}
									>
										<Glyph src={affinityIcon(affinity.slug)} className="size-6" style={{ color: affinity.color }} />
										{affinity.name}
									</button>
								);
							})}
						</div>
					</Step>

					<Step number="02" title="Add cards" className="mt-14">
						{deck.affinities.length === 0 ? (
							<p className="border border-dashed border-white/15 px-6 py-12 text-center text-sm uppercase tracking-[0.25em] text-white/45">
								Pick affinities to see their cards
							</p>
						) : (
							<>
								<div className="mb-6 flex flex-wrap items-center justify-between gap-4">
									<p className="text-sm text-white/55">
										{pool.length} cards. Click a card to add or remove it.
									</p>
									<div role="group" aria-label="Filter by game stage" className="flex gap-2">
										{[null, ...stages].map((option) => (
											<button
												key={option ?? "all"}
												type="button"
												aria-pressed={stageFilter === option}
												onClick={() => setStageFilter(option)}
												className={`border px-3 py-1.5 text-[10px] uppercase tracking-[0.25em] transition-colors ${
													stageFilter === option
														? "border-gold-400/60 bg-gold-400/10 text-gold-400"
														: "border-white/10 text-white/55 hover:text-white"
												}`}
											>
												{option ?? "All"}
											</button>
										))}
									</div>
								</div>

								<ul className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 xl:grid-cols-4">
									{pool.map((card) => {
										const inDeck = deck.cards.includes(card.slug);
										const reason = inDeck ? null : cannotAdd(deck, card);
										return (
											<li key={card.slug}>
												<button
													type="button"
													aria-pressed={inDeck}
													aria-label={`${card.name}${inDeck ? ", in deck" : ""}`}
													disabled={Boolean(reason)}
													title={reason ?? undefined}
													onClick={() => toggleCard(card)}
													className="group relative block w-full text-left transition-[transform,opacity] duration-300 enabled:hover:-translate-y-1 disabled:cursor-not-allowed disabled:opacity-35"
												>
													<GameCard card={card} sizes="(max-width: 640px) 45vw, 200px" />
													{inDeck && (
														<span className="absolute inset-0 flex items-center justify-center bg-black/45">
															<span className="flex size-12 rotate-45 items-center justify-center border border-gold-300 bg-black/70 shadow-[0_0_20px_rgb(219_189_104/0.5)]">
																<span className="-rotate-45 text-lg text-gold-300">✓</span>
															</span>
														</span>
													)}
													<span className="mt-2 flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-white/50">
														<span>{stage(card)} game</span>
														<span className="text-gold-400 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
															{inDeck ? "Remove" : "Add"}
														</span>
													</span>
												</button>
											</li>
										);
									})}
								</ul>
							</>
						)}
					</Step>
				</div>

				{/* Right: the deck */}
				<aside id="deck" aria-label="Your deck" className="scroll-mt-20 lg:sticky lg:top-20 lg:self-start">
					<div className="border border-white/10 bg-[#111111]">
						<div className="border-b border-white/10 p-5">
							<label className="block text-[10px] uppercase tracking-[0.3em] text-white/50" htmlFor="deck-name">
								Deck name
							</label>
							<input
								id="deck-name"
								value={deck.name}
								maxLength={40}
								placeholder="New Deck"
								onChange={(event) => save({ ...deck, name: event.target.value })}
								className="mt-2 w-full border-b border-white/15 bg-transparent pb-2 font-display text-3xl font-bold uppercase tracking-wide text-white outline-none placeholder:text-white/25 focus:border-gold-400"
							/>

							<div className="mt-5 flex items-center gap-3">
								<div className="relative size-11 shrink-0 overflow-hidden border border-white/15 bg-black">
									{hero?.portrait && <Image src={hero.portrait} alt="" fill sizes="44px" className="object-cover" />}
								</div>
								<div className="min-w-0 flex-1">
									<label className="block text-[10px] uppercase tracking-[0.3em] text-white/50" htmlFor="deck-hero">
										Built for
									</label>
									<select
										id="deck-hero"
										value={deck.hero ?? ""}
										onChange={(event) => save({ ...deck, hero: event.target.value || undefined })}
										className="mt-1 w-full border border-white/10 bg-[#0b0b0b] px-2 py-1.5 text-sm text-white outline-none focus:border-gold-400"
									>
										<option value="">Any hero</option>
										{heroes.map((h) => (
											<option key={h.slug} value={h.slug}>
												{h.name}
											</option>
										))}
									</select>
								</div>
							</div>
						</div>

						{/* Affinities and count */}
						<div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
							<div className="flex gap-3">
								{deck.affinities.length ? (
									deck.affinities.map((slug) => {
										const affinity = getAffinity(slug);
										return (
											<span key={slug} className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em]" style={{ color: affinity.color }}>
												<Glyph src={affinityIcon(slug)} className="size-4" />
												{affinity.name}
											</span>
										);
									})
								) : (
									<span className="text-[10px] uppercase tracking-[0.2em] text-white/40">No affinities</span>
								)}
							</div>
							<p className="text-sm text-white/70">
								<span className="font-semibold text-white">{deck.cards.length}</span> / {maxDeckSize}
							</p>
						</div>

						{/* Card list, grouped by when each card comes online */}
						<div className="max-h-[50vh] overflow-y-auto px-5 py-4 lg:max-h-[46vh]">
							{deckCards.length === 0 ? (
								<p className="py-8 text-center text-xs uppercase tracking-[0.25em] text-white/40">No cards yet</p>
							) : (
								stages.map((stageName) => {
									const group = deckCards
										.filter((card) => stage(card) === stageName)
										.sort((a, b) => totalPoints(a) - totalPoints(b));
									if (!group.length) return null;
									return (
										<div key={stageName} className="mb-4 last:mb-0">
											<p className="mb-2 text-[10px] uppercase tracking-[0.3em] text-white/45">{stageName} game</p>
											<ul className="space-y-1.5">
												{group.map((card) => (
													<DeckRow key={card.slug} card={card} onRemove={() => toggleCard(card)} />
												))}
											</ul>
										</div>
									);
								})
							)}
						</div>

						{/* Cost curve */}
						<div className="border-t border-white/10 px-5 py-4">
							<p className="mb-3 text-[10px] uppercase tracking-[0.3em] text-white/50">Cost curve</p>
							<div className="grid grid-cols-3 gap-3">
								{stages.map((stageName) => {
									const count = deckCards.filter((card) => stage(card) === stageName).length;
									return (
										<div key={stageName}>
											<div className="flex h-14 items-end bg-white/[0.03]">
												<div
													className="w-full bg-gradient-to-t from-gold-500 to-gold-300 transition-[height] duration-300"
													style={{ height: `${(count / maxDeckSize) * 100}%` }}
												/>
											</div>
											<p className="mt-1.5 flex justify-between text-[10px] uppercase tracking-[0.15em] text-white/55">
												<span>{stageName}</span>
												<span className="text-white/80">{count}</span>
											</p>
										</div>
									);
								})}
							</div>
						</div>

						{/* Status and actions */}
						<div className="border-t border-white/10 p-5">
							{problems.length ? (
								<ul className="mb-4 space-y-1 text-xs text-white/55">
									{problems.map((problem) => (
										<li key={problem}>· {problem}</li>
									))}
								</ul>
							) : (
								<p className="mb-4 flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-[#5fd07a]">
									<span className="size-1.5 rotate-45 bg-current" /> Ready for a match
								</p>
							)}
							<div className="grid grid-cols-2 gap-2">
								<button
									type="button"
									onClick={copyLink}
									className="bg-gold-400 px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-black transition-colors hover:bg-gold-300"
								>
									{copied ? "Link copied" : "Copy link"}
								</button>
								<button
									type="button"
									onClick={() => save(emptyDeck)}
									className="border border-white/15 px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-white/70 transition-colors hover:border-white/40 hover:text-white"
								>
									Clear deck
								</button>
							</div>
							<p aria-live="polite" className="sr-only">
								{copied ? "Link to this deck copied" : ""}
							</p>
						</div>
					</div>
				</aside>
			</div>

			<MatchSimulator deckCards={deckCards} />

			{/* On small screens the deck panel sits below a long card list, so keep a shortcut to it in view */}
			{deck.affinities.length > 0 && (
				<a
					href="#deck"
					className="fixed inset-x-4 bottom-4 z-40 flex items-center justify-between border border-gold-400/50 bg-[#111111]/95 px-5 py-3 text-xs uppercase tracking-[0.25em] text-white shadow-[0_10px_30px_rgb(0_0_0/0.6)] backdrop-blur lg:hidden"
				>
					<span>
						Deck <span className="font-semibold text-gold-300">{deck.cards.length}</span> / {maxDeckSize}
					</span>
					<span className="text-gold-400">View ↓</span>
				</a>
			)}
		</div>
	);
}

function Step({
	number,
	title,
	className = "",
	children,
}: {
	number: string;
	title: string;
	className?: string;
	children: ReactNode;
}) {
	return (
		<section className={className}>
			<h2 className="mb-5 flex items-baseline gap-4 text-3xl font-bold uppercase tracking-wide">
				<span className="text-sm tracking-[0.3em] text-gold-400">{number}</span>
				{title}
			</h2>
			{children}
		</section>
	);
}

/** One line in the deck list, like the stacked card spines in the game's deck view. */
function DeckRow({ card, onRemove }: { card: Card; onRemove: () => void }) {
	const affinity = getAffinity(card.affinity);
	const cost = pointCost(card);
	const gold = goldCost(card);

	return (
		<li className="group relative flex h-11 items-center overflow-hidden border border-white/10 bg-black">
			<Image src={card.art} alt="" fill sizes="340px" className="object-cover object-[50%_25%] opacity-35 transition-opacity group-hover:opacity-50" />
			<span className="absolute inset-y-0 left-0 w-1" style={{ backgroundColor: affinity.color }} />
			<span className="relative flex flex-1 items-center gap-2 pl-3">
				{attributeNames.map((name) =>
					cost[name] ? (
						<span key={name} className="flex items-center gap-0.5 text-xs text-white">
							<Image src={attributeIcon(name)!} alt={name} width={16} height={16} className="size-4" />
							{cost[name]}
						</span>
					) : null,
				)}
				{gold > 0 && (
					<span className="flex items-center gap-0.5 text-xs text-white">
						<Image src={attributeIcon("Gold")!} alt="Gold" width={16} height={16} className="size-4" />
						{gold}
					</span>
				)}
				<span className="ml-1 truncate text-xs font-semibold uppercase tracking-[0.12em] text-white">{card.name}</span>
			</span>
			<button
				type="button"
				onClick={onRemove}
				aria-label={`Remove ${card.name}`}
				className="relative px-3 text-lg leading-none text-white/45 transition-colors hover:text-white"
			>
				×
			</button>
		</li>
	);
}
