"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import CyclingImage from "@/components/CyclingImage";

const minions = [
	{ src: "/images/home/minion-melee.webp", label: "Melee minion" },
	{ src: "/images/home/minion-ranged.webp", label: "Ranged minion" },
	{ src: "/images/home/minion-siege.webp", label: "Siege minion" },
	{ src: "/images/home/minion-super.webp", label: "Super minion" },
];

const stageSizes = "(max-width: 1024px) 90vw, 460px";

/** The road to the enemy Core, one stop per slide. The Core itself is the banner after the slides. */
const steps: { title: string; description: string; visual: ReactNode }[] = [
	{
		title: "Minions",
		description:
			"Waves of AI-controlled minions march down every lane. Melee and ranged minions lead, siege and super minions hit harder.",
		visual: <CyclingImage images={minions} sizes={stageSizes} />,
	},
	{
		title: "Towers",
		description:
			"Towers guard each lane and hit hard. Let your minion wave take the shots while your team breaks through.",
		visual: <Image src="/images/home/tower.webp" alt="" fill sizes={stageSizes} className="object-cover" />,
	},
	{
		title: "Inhibitors",
		description:
			"The last defense in each lane. Destroy one and your team's minions grow stronger in that lane.",
		visual: <Image src="/images/home/inhibitor.webp" alt="" fill sizes={stageSizes} className="object-cover" />,
	},
];

/**
 * The objectives as a slideshow, after the carousels on Paragon's 2016
 * website: a diamond arrow either side of a row of diamond dots, the copy on
 * the left and the art on the right. Nothing advances on its own.
 */
export default function ObjectiveCarousel({ heading }: { heading: ReactNode }) {
	const [index, setIndex] = useState(0);
	const step = steps[index];
	const go = (next: number) => setIndex((next + steps.length) % steps.length);

	return (
		<div
			role="region"
			aria-roledescription="carousel"
			aria-label="The road to the enemy Core"
			className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:grid-rows-[auto_auto] lg:gap-x-20 lg:gap-y-12"
		>
			<div className="lg:col-start-1 lg:row-start-1">{heading}</div>

			{/* The art for every stop, stacked so switching is a cross-fade */}
			<div className="relative mx-auto aspect-square w-full max-w-[460px] overflow-hidden border border-gold-400/60 bg-[#0b0b0b] shadow-[0_24px_60px_rgb(0_0_0/0.6)] lg:col-start-2 lg:row-span-2 lg:row-start-1">
				{steps.map((s, i) => (
					<div
						key={s.title}
						aria-hidden={i !== index}
						className={`absolute inset-0 transition-opacity duration-700 ${i === index ? "opacity-100" : "opacity-0"}`}
					>
						{s.visual}
					</div>
				))}
			</div>

			<div className="lg:col-start-1 lg:row-start-2">
				{/* Every stop's copy shares one grid cell, so the box is as tall as the longest and the controls never move */}
				<div className="grid">
					{steps.map((s, i) => (
						<div
							key={s.title}
							className={`[grid-area:1/1] transition-opacity duration-500 ${i === index ? "opacity-100" : "invisible opacity-0"}`}
						>
							<h3 className="text-3xl font-semibold uppercase tracking-wide text-white md:text-4xl">{s.title}</h3>
							<p className="mt-4 max-w-md text-base leading-8 tracking-[0.08em] text-white/75">{s.description}</p>
						</div>
					))}
				</div>

				{/* Screen readers hear the new stop when it changes */}
				<p aria-live="polite" className="sr-only">
					{`${step.title}, ${index + 1} of ${steps.length}`}
				</p>

				{/* Paragon's carousel controls: diamond arrows around diamond dots */}
				<div className="mt-10 flex items-center gap-6">
					<DiamondArrow direction="previous" onClick={() => go(index - 1)} />

					<div className="flex items-center gap-1">
						{steps.map((s, i) => (
							<button
								key={s.title}
								type="button"
								aria-label={`Show ${s.title}`}
								aria-current={i === index ? "step" : undefined}
								onClick={() => setIndex(i)}
								className="group flex size-8 items-center justify-center"
							>
								<span
									className={`size-2.5 rotate-45 border border-gold-400 transition-colors ${
										i === index ? "bg-gold-400" : "bg-transparent group-hover:bg-gold-400/40"
									}`}
								/>
							</button>
						))}
					</div>

					<DiamondArrow direction="next" onClick={() => go(index + 1)} />
				</div>
			</div>
		</div>
	);
}

function DiamondArrow({ direction, onClick }: { direction: "previous" | "next"; onClick: () => void }) {
	return (
		<button
			type="button"
			aria-label={direction === "previous" ? "Previous objective" : "Next objective"}
			onClick={onClick}
			className="group relative flex size-12 items-center justify-center text-gold-400"
		>
			<span
				aria-hidden="true"
				className="absolute inset-[15%] rotate-45 border border-gold-400/60 transition-colors group-hover:border-gold-400 group-hover:bg-gold-400/10"
			/>
			<svg aria-hidden="true" viewBox="0 0 12 12" className={`relative size-3.5 ${direction === "previous" ? "rotate-180" : ""}`}>
				<path d="M4 1.5 8.5 6 4 10.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
			</svg>
		</button>
	);
}
