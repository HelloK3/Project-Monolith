import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import CardTile from "@/components/CardTile";
import GameCard from "@/components/GameCard";
import Glyph from "@/components/Glyph";
import { Fan } from "@/components/ImageFan";
import { cards } from "@/data/cards";
import {
	affinities,
	getAffinity,
	getRarity,
	isAffinitySlug,
	isRaritySlug,
	rarities,
	type AffinitySlug,
	type RaritySlug,
} from "@/data/card-types";
import { affinityIcon, attributeIcon } from "@/data/ui-icons";

// One card from each affinity for the hand in the header, mixing rare and epic frames.
const handSlugs = ["grinning-spectre", "pack-leader", "hellfire-engine", "arcane-dancer", "brilliant-fortification"];

// What the colored diamonds in a card's corner mean. Spending points in an
// attribute raises it, and a card can only go in a deck once its costs are met.
const attributes = [
	{ name: "Agility", color: "#e8954a", raises: "Attack speed and basic armor" },
	{ name: "Vitality", color: "#5fd07a", raises: "Health and health regen" },
	{ name: "Intellect", color: "#b07af0", raises: "Mana and mana regen" },
];

export const metadata: Metadata = {
	title: "Cards",
	description: "Every card from Paragon v45: affinities, rarities, costs, stats and effects.",
};

type CardsPageProps = {
	searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

type Filters = { affinity: AffinitySlug | null; rarity: RaritySlug | null };

/** Builds a /cards URL for a filter combination, leaving out empty filters. */
function cardsHref({ affinity, rarity }: Filters) {
	const params = new URLSearchParams();
	if (affinity) params.set("affinity", affinity);
	if (rarity) params.set("rarity", rarity);
	const query = params.toString();
	return query ? `/cards?${query}` : "/cards";
}

// Like the hero roster, both filters live in the URL, so they can be combined
// (?affinity=chaos&rarity=epic), linked to, and need no client-side state.
export default async function CardsPage({ searchParams }: CardsPageProps) {
	const params = await searchParams;
	const active: Filters = {
		affinity: isAffinitySlug(params.affinity) ? params.affinity : null,
		rarity: isRaritySlug(params.rarity) ? params.rarity : null,
	};

	const visibleCards = cards.filter(
		(card) =>
			(!active.affinity || card.affinity === active.affinity) &&
			(!active.rarity || card.rarity === active.rarity),
	);

	const hand = handSlugs.flatMap((slug) => cards.filter((card) => card.slug === slug));

	const filterGroups = [
		{
			label: "Filter cards by affinity",
			options: [
				{ label: "All", href: cardsHref({ ...active, affinity: null }), isActive: !active.affinity, color: undefined, icon: undefined },
				...affinities.map((affinity) => ({
					label: affinity.name,
					href: cardsHref({ ...active, affinity: affinity.slug }),
					isActive: active.affinity === affinity.slug,
					color: affinity.color,
					icon: affinityIcon(affinity.slug),
				})),
			],
		},
		{
			label: "Filter cards by rarity",
			options: [
				{ label: "Any rarity", href: cardsHref({ ...active, rarity: null }), isActive: !active.rarity, color: undefined, icon: undefined },
				...rarities.map((rarity) => ({
					label: rarity.name,
					href: cardsHref({ ...active, rarity: rarity.slug }),
					isActive: active.rarity === rarity.slug,
					color: undefined,
					icon: undefined,
				})),
			],
		},
	];

	const heading =
		[active.rarity && getRarity(active.rarity).name, active.affinity && getAffinity(active.affinity).name]
			.filter(Boolean)
			.join(" ") || "All";

	return (
		<main className="min-h-screen bg-[#0b0b0b] text-white">
			{/* Header */}
			<section className="relative overflow-hidden border-b border-white/10 px-6 pb-20 pt-32 md:px-12 md:pb-24 md:pt-40">
				<div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_75%_60%,rgb(219_189_104/0.09),transparent_60%)]" />

				<div className="relative mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,480px)]">
					<div>
						<p className="mb-5 text-sm uppercase tracking-[0.4em] text-gold-400">
							The Cards
						</p>

						<h1 className="max-w-4xl text-6xl font-bold uppercase tracking-wide md:text-8xl">
							Build your deck.
						</h1>

						<p className="mt-8 max-w-2xl text-lg leading-8 text-white/50">
							Every card from Paragon v45&apos;s card system, with its affinity,
							rarity, attribute costs, stats and effects, taken from the game
							files and drawn in the game&apos;s own card frames.
						</p>

						{/* Attribute key */}
						<dl className="mt-10 grid max-w-2xl gap-px border border-white/10 bg-white/10 sm:grid-cols-3">
							{attributes.map((attribute) => (
								<div key={attribute.name} className="flex items-center gap-4 bg-[#111111] p-4">
									<Image src={attributeIcon(attribute.name)!} alt="" width={36} height={36} className="size-9" />
									<div>
										<dt className="text-xs font-semibold uppercase tracking-[0.25em]" style={{ color: attribute.color }}>
											{attribute.name}
										</dt>
										<dd className="mt-1 text-xs leading-5 text-white/55">{attribute.raises}</dd>
									</div>
								</div>
							))}
						</dl>
						<p className="mt-3 max-w-2xl text-xs leading-5 text-white/55">
							The diamonds in a card&apos;s corner are its cost: the attribute
							points a hero needs before the card can go in their deck.
						</p>

						<Link
							href="/deck"
							className="mt-8 inline-flex bg-gold-400 px-7 py-4 text-xs font-semibold uppercase tracking-[0.3em] text-black transition-colors hover:bg-gold-300"
						>
							Open the deck builder
						</Link>
					</div>

					{/* A hand of cards */}
					<div className="relative mx-auto hidden aspect-[6/5] w-full max-w-[480px] sm:block">
						<Fan
							spread="always"
							itemClassName="w-[28%]"
							items={hand.map((card) => ({
								key: card.slug,
								content: <GameCard card={card} sizes="160px" priority className="drop-shadow-[0_16px_24px_rgb(0_0_0/0.7)]" />,
							}))}
						/>
					</div>
				</div>
			</section>

			{/* Card Gallery */}
			<section className="px-6 py-20 md:px-12 md:py-28">
				<div className="mx-auto max-w-7xl">
					<div className="mb-10 flex flex-col gap-6 border-b border-white/10 pb-6 lg:flex-row lg:items-end lg:justify-between">
						<div>
							<p className="text-xs uppercase tracking-[0.3em] text-white/55">
								Collection
							</p>

							<h2 className="mt-2 text-2xl font-semibold uppercase tracking-wide">
								{heading} Cards
								<span className="ml-3 text-base font-normal text-white/55">
									{visibleCards.length}
								</span>
							</h2>
						</div>

						<div className="flex flex-col gap-3 lg:items-end">
							{filterGroups.map((group) => (
								<nav key={group.label} aria-label={group.label} className="flex flex-wrap gap-2">
									{group.options.map((option) => (
										<Link
											key={option.label}
											href={option.href}
											scroll={false}
											aria-current={option.isActive ? "page" : undefined}
											className={`flex items-center gap-2 border px-3 py-2 text-xs uppercase tracking-widest transition-colors ${
												option.isActive
													? "border-gold-400/60 bg-gold-400/10 text-gold-400"
													: "border-white/10 text-white/50 hover:border-gold-400/50 hover:text-gold-400"
											}`}
										>
											{option.icon && (
												<Glyph src={option.icon} className="size-4" style={{ color: option.color }} />
											)}
											{option.label}
										</Link>
									))}
								</nav>
							))}
						</div>
					</div>

					{visibleCards.length > 0 ? (
						<div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 xl:gap-x-5">
							{visibleCards.map((card) => (
								<CardTile key={card.slug} card={card} />
							))}
						</div>
					) : (
						<div className="border border-white/10 bg-[#111111] px-8 py-16 text-center">
							<p className="text-sm uppercase tracking-[0.3em] text-white/60">
								No {heading.toLowerCase()} cards
							</p>

							<Link
								href="/cards"
								scroll={false}
								className="mt-6 inline-flex text-xs uppercase tracking-[0.3em] text-gold-400 transition-colors hover:text-gold-300"
							>
								Show all cards →
							</Link>
						</div>
					)}
				</div>
			</section>
		</main>
	);
}
