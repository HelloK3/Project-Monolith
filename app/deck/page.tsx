import type { Metadata } from "next";
import { Suspense } from "react";
import DeckBuilder, { type HeroChoice } from "@/components/deck/DeckBuilder";
import { cards } from "@/data/cards";
import { heroes } from "@/data/heroes";

export const metadata: Metadata = {
	title: "Deck Builder",
	description:
		"Build a Paragon v45 deck: pick two affinities, choose up to 12 cards, then try equipping them with attribute points the way you would in a match.",
};

export default function DeckPage() {
	// Only what the builder needs crosses to the browser, not whole hero profiles.
	const heroChoices: HeroChoice[] = heroes.map((hero) => ({
		slug: hero.slug,
		name: hero.name,
		portrait: hero.status === "complete" ? hero.portrait : undefined,
	}));

	return (
		<main className="min-h-screen bg-[#0b0b0b] text-white">
			<section className="relative overflow-hidden border-b border-white/10 px-6 pb-16 pt-32 md:px-12 md:pb-20 md:pt-40">
				<div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_80%_20%,rgb(219_189_104/0.08),transparent_60%)]" />
				<div className="relative mx-auto max-w-7xl">
					<p className="mb-5 text-sm uppercase tracking-[0.4em] text-gold-400">Deck Builder</p>
					<h1 className="max-w-4xl text-6xl font-bold uppercase tracking-wide md:text-8xl">Forge a deck.</h1>
					<p className="mt-8 max-w-2xl text-lg leading-8 text-white/50">
						Decks in Paragon v45 have two affinities and up to 12 cards, and need at least three to take
						into a match. Build one, share it as a link, then try equipping it the way you would in game.
					</p>
				</div>
			</section>

			<section className="px-6 py-16 md:px-12 md:py-20">
				<div className="mx-auto max-w-7xl">
					{/* The builder reads the deck from the URL, so it renders in the browser. */}
					<Suspense fallback={<p className="py-24 text-center text-sm uppercase tracking-[0.3em] text-white/40">Loading the deck builder…</p>}>
						<DeckBuilder cards={cards} heroes={heroChoices} />
					</Suspense>
				</div>
			</section>
		</main>
	);
}
