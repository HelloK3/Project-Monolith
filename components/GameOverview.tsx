import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import GameCard from "@/components/GameCard";
import ImageFan, { Fan } from "@/components/ImageFan";
import { cards } from "@/data/cards";
import { heroes } from "@/data/heroes";

// One hero and one card from each affinity, picked for contrast.
const fanHeroes = ["aurora", "kwang", "sevarog", "shinbi", "wraith"];
const fanCards = ["hellfire-engine", "grinning-spectre", "brilliant-fortification", "echodrive", "one-of-the-tribe"];

export default function GameOverview() {
	const heroImages = fanHeroes.flatMap((slug) => {
		const hero = heroes.find((h) => h.slug === slug);
		return hero?.status === "complete" ? [{ src: hero.portrait, alt: "" }] : [];
	});
	const fanCardData = fanCards.flatMap((slug) => cards.filter((card) => card.slug === slug));

	return (
		<section id="game" className="scroll-mt-16 bg-[#111111] px-6 py-24 md:py-32">
			<div className="mx-auto max-w-6xl">
				<div className="mb-16 max-w-3xl">
					<p className="mb-4 text-sm uppercase tracking-[0.4em] text-gold-400">
						The Game
					</p>

					<h2 className="text-4xl font-bold uppercase tracking-wider text-white md:text-6xl">
						A Third-Person MOBA
					</h2>

					<p className="mt-6 text-lg leading-8 text-white/60">
						Paragon is a third-person multiplayer online battle arena built
						around strategic team play, powerful heroes, and intense
						five-versus-five combat.
					</p>
				</div>

				<div className="grid gap-6 md:grid-cols-3">
					<OverviewCard
						href="/heroes"
						number="01"
						title="Heroes"
						description={`Choose from a roster of ${heroes.length} heroes, each with their own abilities, role and playstyle.`}
						cta="Browse heroes"
						visual={
							<ImageFan
								images={heroImages}
								itemClassName="w-[30%] aspect-square"
								sizes="160px"
							/>
						}
					/>

					<OverviewCard
						href="/cards"
						number="02"
						title="Strategy"
						description="Build a deck of cards to shape your hero's power, then make the right calls with your team at the right time."
						cta="Explore the cards"
						visual={
							<Fan
								itemClassName="w-[23%]"
								items={fanCardData.map((card) => ({
									key: card.slug,
									content: (
										<GameCard card={card} sizes="120px" className="drop-shadow-[0_10px_16px_rgb(0_0_0/0.7)]" />
									),
								}))}
							/>
						}
					/>

					<OverviewCard
						href="/#battlefield"
						number="03"
						title="The Battlefield"
						description="Fight through lanes, defeat enemy structures, secure objectives, and push toward the enemy core."
						cta="See the map"
						visual={
							<Image
								src="/images/home/clash.webp"
								alt=""
								fill
								sizes="(max-width: 768px) 100vw, 33vw"
								className="object-cover object-[30%_center] transition-transform duration-700 ease-out group-hover:scale-105 group-focus-visible:scale-105"
							/>
						}
					/>
				</div>
			</div>
		</section>
	);
}

function OverviewCard({
	href,
	number,
	title,
	description,
	cta,
	visual,
}: {
	href: string;
	number: string;
	title: string;
	description: string;
	cta: string;
	visual: ReactNode;
}) {
	return (
		<Link
			href={href}
			className="group flex flex-col border border-white/10 bg-white/[0.03] transition-colors hover:border-gold-400/40 focus-visible:border-gold-400/60 focus-visible:outline-none"
		>
			<div className="relative aspect-[16/10] overflow-hidden border-b border-white/10 bg-[radial-gradient(ellipse_at_center,rgb(219_189_104/0.08),transparent_70%)]">
				{visual}
			</div>

			<div className="flex flex-1 flex-col p-8">
				<p className="mb-3 text-sm uppercase tracking-widest text-gold-400">{number}</p>

				<h3 className="text-xl font-semibold uppercase tracking-wide text-white">{title}</h3>

				<p className="mt-4 flex-1 leading-7 text-white/60">{description}</p>

				<p className="mt-6 text-[10px] uppercase tracking-[0.3em] text-white/55 transition-colors group-hover:text-gold-400 group-focus-visible:text-gold-400">
					{cta} →
				</p>
			</div>
		</Link>
	);
}
