import Image from "next/image";
import type { ReactNode } from "react";
import CyclingImage from "@/components/CyclingImage";

const minions = [
	{ src: "/images/home/minion-melee.webp", label: "Melee minion" },
	{ src: "/images/home/minion-ranged.webp", label: "Ranged minion" },
	{ src: "/images/home/minion-siege.webp", label: "Siege minion" },
	{ src: "/images/home/minion-super.webp", label: "Super minion" },
];

const objectives: { number: string; title: string; description: string; visual: ReactNode }[] = [
	{
		number: "01",
		title: "Minions",
		description:
			"Waves of AI-controlled minions march down every lane. Melee and ranged minions lead, siege and super minions hit harder.",
		visual: <CyclingImage images={minions} sizes="(max-width: 768px) 100vw, 25vw" />,
	},
	{
		number: "02",
		title: "Towers",
		description:
			"Towers guard each lane and hit hard. Let your minion wave take the shots while your team breaks through.",
		visual: <ObjectiveImage src="/images/home/tower.webp" />,
	},
	{
		number: "03",
		title: "Inhibitors",
		description:
			"The last defense in each lane. Destroy one and your team's minions grow stronger in that lane.",
		visual: <ObjectiveImage src="/images/home/inhibitor.webp" />,
	},
	{
		number: "04",
		title: "Core",
		description:
			"The heart of each base. Reach it, destroy it, and the match is over.",
		visual: <ObjectiveImage src="/images/home/dawn.webp" className="object-[50%_15%]" />,
	},
];

export default function ObjectiveSection() {
	return (
		<section id="objectives" className="scroll-mt-16 relative overflow-hidden bg-[#111111] px-6 py-24 md:py-32">
			<div className="mx-auto max-w-7xl">
				<div className="mb-16 max-w-3xl">
					<p className="mb-4 text-sm uppercase tracking-[0.4em] text-gold-400">
						The Objective
					</p>

					<h2 className="text-4xl font-bold uppercase tracking-wider text-white md:text-6xl">
						Push. Destroy. Conquer.
					</h2>

					<p className="mt-6 text-lg leading-8 text-white/60">
						Every match begins with the same goal: break through the enemy
						defenses and destroy their Core.
					</p>
				</div>

				<ol className="grid gap-10 sm:grid-cols-2 md:grid-cols-4 md:gap-6">
					{objectives.map((objective, index) => (
						<li key={objective.number} className="relative">
							<div className="relative aspect-[4/3] overflow-hidden border border-white/10 bg-[#0b0b0b] md:aspect-square">
								{objective.visual}

								<span className="absolute left-3 top-3 border border-gold-400/40 bg-black/60 px-2 py-1 text-xs tracking-[0.2em] text-gold-400">
									{objective.number}
								</span>
							</div>

							{/* Arrow to the next step */}
							{index < objectives.length - 1 && (
								<span
									aria-hidden="true"
									className="absolute -right-5 top-1/3 z-10 hidden text-gold-400/70 md:block"
								>
									›
								</span>
							)}

							<h3 className="mt-6 text-3xl font-semibold uppercase tracking-wide text-white">
								{objective.title}
							</h3>

							<p className="mt-3 leading-7 text-white/60">{objective.description}</p>
						</li>
					))}
				</ol>

				{/* Final objective: the two bases face off */}
				<div className="relative mt-20 overflow-hidden border border-white/10">
					<div className="grid grid-cols-2">
						<div className="relative aspect-[3/4] sm:aspect-[4/3] md:aspect-[16/10]">
							<Image
								src="/images/home/dawn.webp"
								alt="The Dawn base, a white and gold citadel beneath a glowing blue core"
								fill
								sizes="50vw"
								className="object-cover object-[50%_40%]"
							/>
						</div>
						<div className="relative aspect-[3/4] sm:aspect-[4/3] md:aspect-[16/10]">
							<Image
								src="/images/home/dusk.webp"
								alt="The Dusk base, a dark spiked spire split by a molten seam"
								fill
								sizes="50vw"
								className="object-cover object-[50%_40%]"
							/>
						</div>
					</div>

					{/* Shade so the text reads over the art */}
					<div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10" />
					<div className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-gold-400/60" />

					<span className="absolute left-4 top-4 bg-black/70 px-2 py-1 text-[11px] uppercase tracking-[0.35em] text-white md:left-6 md:top-6">
						Dawn
					</span>
					<span className="absolute right-4 top-4 bg-black/70 px-2 py-1 text-[11px] uppercase tracking-[0.35em] text-white md:right-6 md:top-6">
						Dusk
					</span>

					<div className="absolute inset-x-0 bottom-0 p-6 md:p-12">
						<p className="text-sm uppercase tracking-[0.3em] text-gold-400">The Goal</p>

						<h3 className="mt-3 text-3xl font-bold uppercase tracking-wide text-white md:text-5xl">
							Destroy the Core
						</h3>

						<p className="mt-4 hidden max-w-2xl leading-7 text-white/75 sm:block">
							Dawn and Dusk each guard a Core at the heart of their base. Fight
							together, push through the enemy defenses, and when the opposing
							Core falls, the match is won.
						</p>
					</div>
				</div>
			</div>
		</section>
	);
}

function ObjectiveImage({ src, className = "" }: { src: string; className?: string }) {
	return (
		<Image
			src={src}
			alt=""
			fill
			sizes="(max-width: 768px) 100vw, 25vw"
			className={`object-cover ${className}`}
		/>
	);
}
