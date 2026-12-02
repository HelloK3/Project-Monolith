import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import AbilityDescription from "@/components/AbilityDescription";
import CardTile from "@/components/CardTile";
import DiamondRule from "@/components/DiamondRule";
import GameCard from "@/components/GameCard";
import Glyph from "@/components/Glyph";
import TiltCard from "@/components/TiltCard";
import { cards } from "@/data/cards";
import { getAffinity, getRarity } from "@/data/card-types";
import { activationIcon, affinityIcon, attributeIcon, statIcon } from "@/data/ui-icons";

type CardPageProps = {
	params: Promise<{ slug: string }>;
};

const getCard = (slug: string) => cards.find((card) => card.slug === slug);

// Build every card page ahead of time and 404 anything else.
export function generateStaticParams() {
	return cards.map((card) => ({ slug: card.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: CardPageProps): Promise<Metadata> {
	const card = getCard((await params).slug);
	if (!card) return {};

	return {
		title: card.name,
		description: `${getRarity(card.rarity).name} ${getAffinity(card.affinity).name} card from Paragon v45.`,
	};
}

export default async function CardPage({ params }: CardPageProps) {
	const card = getCard((await params).slug);
	if (!card) notFound();

	const affinity = getAffinity(card.affinity);
	const related = cards
		.filter((other) => other.affinity === card.affinity && other.slug !== card.slug)
		.slice(0, 6);

	const badges = [getRarity(card.rarity).name, card.trait, card.starter && "Starter deck"].filter(
		(badge): badge is string => Boolean(badge),
	);

	return (
		<main className="min-h-screen bg-[#080b0f] text-white">
			<section className="overflow-hidden border-b border-white/10 px-6 pb-20 pt-28 md:px-12 md:pb-28 md:pt-36">
				<div className="mx-auto max-w-7xl">
					<Link
						href="/cards"
						className="mb-12 inline-flex text-xs uppercase tracking-[0.35em] text-white/60 transition-colors hover:text-gold-400"
					>
						← Cards
					</Link>

					<div className="grid gap-14 md:grid-cols-[minmax(0,360px)_1fr] md:gap-16 lg:gap-24">
						{/* The card */}
						<div className="relative mx-auto w-full max-w-[360px] pt-[4%]">
							<div
								aria-hidden="true"
								className="absolute inset-[-10%] rounded-full opacity-60 blur-3xl"
								style={{ background: `radial-gradient(closest-side, ${affinity.color}40, transparent)` }}
							/>
							{/* Shadow as its own blurred layer, so it doesn't redraw while the card tilts */}
							<div aria-hidden="true" className="absolute inset-x-[8%] bottom-[-3%] top-[10%] bg-black/70 blur-2xl" />
							<TiltCard className="relative">
								<GameCard card={card} sizes="360px" priority shine="full" />
							</TiltCard>
						</div>

						{/* Details, laid out like the game's card tooltip */}
						<div className="min-w-0">
							<div className="mb-6 flex items-center gap-3" style={{ color: affinity.color }}>
								<Glyph src={affinityIcon(affinity.slug)} className="size-5" />
								<p className="text-xs uppercase tracking-[0.45em]">{affinity.name}</p>
							</div>

							<h1 className="break-words text-[clamp(3rem,9vw,6.5rem)] font-bold uppercase leading-[0.9] tracking-wide">
								{card.name}
							</h1>

							<p className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs uppercase tracking-[0.3em] text-white/60">
								{badges.map((badge) => (
									<span key={badge}>{badge}</span>
								))}
							</p>

							<DiamondRule className="mt-10" />

							{/* Effects */}
							{card.effects.map((effect) => (
								<div key={effect.name} className="mt-10">
									<h2 className="text-3xl font-semibold uppercase tracking-wide">{effect.name}</h2>
									<p className="mt-3 flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-gold-400">
										<Glyph src={activationIcon(effect.activation)} className="size-4" />
										{effect.activation}
									</p>
									<AbilityDescription parts={effect.description} />
								</div>
							))}

							{/* Stats and costs */}
							<div className="mt-12 grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2">
								<div className="bg-[#0b0f14] p-6">
									<p className="text-[10px] uppercase tracking-[0.3em] text-white/55">Grants</p>
									<ul className="mt-5 space-y-4">
										{card.stats.map((stat) => {
											const icon = statIcon(stat.label);
											return (
												<li key={stat.label} className="flex items-center gap-3">
													{icon ? <Glyph src={icon} className="size-5 text-white/70" /> : <span className="size-5" />}
													<span className="text-lg font-semibold text-white">{stat.value}</span>
													<span className="text-sm text-white/55">{stat.label}</span>
												</li>
											);
										})}
									</ul>
								</div>

								<div className="bg-[#0b0f14] p-6">
									<p className="text-[10px] uppercase tracking-[0.3em] text-white/55">Costs</p>
									<ul className="mt-5 space-y-4">
										{card.costs.map((cost) => {
											const icon = attributeIcon(cost.label);
											return (
												<li key={cost.label} className="flex items-center gap-3">
													{icon ? <Image src={icon} alt="" width={28} height={28} className="size-7" /> : <span className="size-7" />}
													<span className="text-lg font-semibold text-white">{cost.amount}</span>
													<span className="text-sm text-white/55">{cost.label}</span>
												</li>
											);
										})}
									</ul>
								</div>
							</div>

							<p className="mt-6 max-w-xl text-xs leading-6 text-white/55">
								Ranges show how an effect scales across the game&apos;s 20 value steps.
							</p>

							<Link
								href={`/deck?affinities=${card.affinity}&cards=${card.slug}`}
								className="mt-8 inline-flex bg-gold-400 px-7 py-4 text-xs font-semibold uppercase tracking-[0.3em] text-black transition-colors hover:bg-gold-300"
							>
								Build a deck with this card
							</Link>
						</div>
					</div>
				</div>
			</section>

			{/* Related cards */}
			{related.length > 0 && (
				<section className="px-6 py-20 md:px-12 md:py-24">
					<div className="mx-auto max-w-7xl">
						<div className="mb-8 flex items-end justify-between gap-6">
							<h2 className="text-2xl font-semibold uppercase tracking-wide">
								More {affinity.name} cards
							</h2>
							<Link
								href={`/cards?affinity=${affinity.slug}`}
								className="text-xs uppercase tracking-[0.3em] text-gold-400 transition-colors hover:text-gold-300"
							>
								View all →
							</Link>
						</div>

						<div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-6">
							{related.map((other) => (
								<CardTile key={other.slug} card={other} />
							))}
						</div>
					</div>
				</section>
			)}
		</main>
	);
}
