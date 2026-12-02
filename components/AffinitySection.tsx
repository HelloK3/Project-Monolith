import AffinityWheel, { type AffinityEntry } from "@/components/AffinityWheel";
import { cards } from "@/data/cards";
import { getAffinity, type AffinitySlug } from "@/data/card-types";

/**
 * The five affinities in the order of the cycle described in the game's own
 * lore: growth leads to knowledge, knowledge to order, order sinks into
 * death, death causes chaos, and chaos leads back to growth. Each has a card
 * trait of its own; the descriptions are the game's, lightly trimmed.
 */
const cycle: { slug: AffinitySlug; trait: string; description: string; cards: string[] }[] = [
	{
		slug: "growth",
		trait: "Cultivate",
		description:
			"Cultivate cards cost gold, tied to one attribute. The more of that attribute you buy, the less the card costs. Cultivate and reap the rewards.",
		cards: ["flame-of-zechin", "growth-totem", "one-of-the-tribe"],
	},
	{
		slug: "knowledge",
		trait: "Consumable",
		description:
			"Consumable cards are active cards bought with gold and used up when activated; return to base to buy them again. Those who consume knowledge wisely find the path to victory.",
		cards: ["accelerator", "power-tap", "echodrive"],
	},
	{
		slug: "order",
		trait: "Elevate",
		description:
			"Elevate cards are tied to one attribute and grow stronger as you buy more of it, as long as they're the only card equipped. For the sake of order, only one may be elevated above the rest.",
		cards: ["gates-of-salvation", "godmother-vigilant", "brilliant-fortification"],
	},
	{
		slug: "death",
		trait: "Cursed",
		description:
			"Cursed cards bring powerful, insidious abilities, but once equipped they can't be taken off. Victory often comes with sacrifice when dealing in death.",
		cards: ["lord-volstok", "pestilence", "grinning-spectre"],
	},
	{
		slug: "chaos",
		trait: "Combustible",
		description:
			"Combustible cards cost gold and grant powerful abilities, but they're lost when your hero dies. Risk, chaos, and reward.",
		cards: ["profiteer", "dune-winds", "hellfire-engine"],
	},
];

export default function AffinitySection() {
	const entries: AffinityEntry[] = cycle.map((entry) => ({
		...entry,
		name: getAffinity(entry.slug).name,
		color: getAffinity(entry.slug).color,
		count: cards.filter((card) => card.affinity === entry.slug).length,
		cards: entry.cards.flatMap((slug) => cards.filter((card) => card.slug === slug)),
	}));

	return (
		<section id="affinities" className="scroll-mt-16 relative overflow-hidden bg-[#111111] px-6 py-24 md:py-32">
			<div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_25%_50%,rgb(219_189_104/0.06),transparent_60%)]" />
			<div className="relative mx-auto max-w-7xl">
				<div className="mb-16 max-w-3xl">
					<p className="mb-4 text-sm uppercase tracking-[0.4em] text-gold-400">The Cards</p>
					<h2 className="text-4xl font-bold uppercase tracking-wider text-white md:text-6xl">
						Five affinities. One cycle.
					</h2>
					<blockquote className="mt-6 border-l border-gold-400/50 pl-5 text-lg italic leading-8 text-white/60">
						&ldquo;Growth leads to knowledge, which brings about order. But order inevitably sinks
						into death, causing chaos.&rdquo;
						<footer className="mt-2 text-xs not-italic uppercase tracking-[0.3em] text-white/45">
							From Paragon&apos;s lore
						</footer>
					</blockquote>
				</div>

				<AffinityWheel entries={entries} />
			</div>
		</section>
	);
}
