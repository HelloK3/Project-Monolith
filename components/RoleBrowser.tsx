"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import MapLayer, { type MapArea } from "@/components/MapLayer";
import type { RoleSlug } from "@/data/roles";

export type RoleEntry = {
	slug: RoleSlug;
	name: string;
	shortName: string;
	description: string;
	area: MapArea;
	/** Which way out of base the draft screen points this role. */
	route: string;
	heroes: { slug: string; portrait: string }[];
};

/**
 * The role cards, with the game's draft-screen view above them. In the
 * draft lobby, Paragon shows the view from your base with a glowing path to
 * the exit your position takes; hovering or focusing a card here switches
 * the view to that role's path.
 */
export default function RoleBrowser({ roles }: { roles: RoleEntry[] }) {
	const [shown, setShown] = useState<RoleSlug>(roles[0].slug);
	const current = roles.find((role) => role.slug === shown) ?? roles[0];

	return (
		<div>
			{/* Draft screen view */}
			<figure className="relative mb-px hidden aspect-[16/9] overflow-hidden border border-white/10 bg-black md:block md:aspect-[21/9] lg:aspect-[3/1]">
				{roles.map((role) => (
					<Image
						key={role.slug}
						src={`/images/home/draft/${role.slug}.webp`}
						alt=""
						fill
						sizes="(max-width: 1280px) 100vw, 1280px"
						className={`object-cover object-[50%_70%] transition-opacity duration-700 ${
							role.slug === shown ? "opacity-100" : "opacity-0"
						}`}
					/>
				))}
				{/* Shade the sky, where the caption sits, so the gates and lit paths below stay clear */}
				<div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/20 to-transparent" />

				<p className="absolute bottom-4 right-5 text-[10px] uppercase tracking-[0.3em] text-white/75 [text-shadow:0_1px_4px_rgb(0_0_0/0.9)] md:bottom-6 md:right-8">
					Draft screen · Leaving the Dawn base
				</p>

				<figcaption key={current.slug} className="absolute inset-x-0 top-0 animate-[fade-in_400ms_ease-out] p-5 md:p-8">
					<p className="text-[10px] uppercase tracking-[0.3em] text-gold-400">{current.shortName}</p>
					<p className="mt-1 font-display text-3xl font-bold uppercase tracking-wide text-white md:text-5xl">
						{current.name}
					</p>
					<p className="mt-2 max-w-xl text-sm text-white/75 md:text-base">{current.route}</p>
				</figcaption>
			</figure>

			{/* Role cards: each one opens the hero roster filtered to that role */}
			<div className="grid gap-px bg-white/10 md:grid-cols-5">
				{roles.map((role, index) => {
					const isShown = role.slug === shown;
					return (
						<Link
							key={role.slug}
							href={`/heroes?role=${role.slug}`}
							onMouseEnter={() => setShown(role.slug)}
							onFocus={() => setShown(role.slug)}
							className={`group relative flex flex-col justify-between gap-8 overflow-hidden p-6 transition-colors duration-300 focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-gold-400 md:min-h-80 ${
								isShown ? "bg-[#181818]" : "bg-[#111111]"
							}`}
						>
							{/* Where the role plays, with three of its heroes */}
							<div className="relative -mx-6 -mt-6 mb-2 aspect-[16/9] overflow-hidden border-b border-white/10 md:aspect-square">
								<div className="absolute inset-[6%] opacity-70 transition-opacity duration-500 group-hover:opacity-35 group-focus-visible:opacity-35">
									<MapLayer
										lit={{ [role.area]: 1 }}
										mapOpacity={0.55}
										sizes="(max-width: 768px) 60vw, 220px"
										className="mx-auto h-full w-auto"
									/>
								</div>

								<div className="absolute inset-x-0 bottom-4 flex justify-center">
									{role.heroes.map((hero) => (
										<div
											key={hero.slug}
											className="relative -mx-2 aspect-square w-[18%] overflow-hidden border border-white/20 bg-[#111111] shadow-[0_6px_20px_rgb(0_0_0/0.7)] transition-all duration-500 ease-out group-hover:mx-1 group-hover:-translate-y-2 group-focus-visible:mx-1 group-focus-visible:-translate-y-2 md:w-[28%]"
										>
											<Image src={hero.portrait} alt="" fill sizes="80px" className="object-cover" />
										</div>
									))}
								</div>
							</div>

							{/* Number */}
							<div className="flex items-center justify-between">
								<span className="text-xs tracking-[0.3em] text-gold-400">{String(index + 1).padStart(2, "0")}</span>
								<span
									className={`text-xs tracking-widest transition-colors ${
										isShown ? "text-gold-400/70" : "text-white/55"
									}`}
								>
									{role.shortName}
								</span>
							</div>

							{/* Role name */}
							<div>
								<div
									className={`mb-4 h-px transition-all duration-300 ${
										isShown ? "w-16 bg-gold-400" : "w-8 bg-gold-400/50"
									}`}
								/>

								<h3 className="text-2xl font-semibold uppercase tracking-wide text-white">{role.name}</h3>

								{/* Always visible on touch-sized screens; revealed on hover or keyboard focus on desktop */}
								<p className="mt-3 overflow-hidden text-sm leading-6 text-white/50 transition-all duration-300 md:max-h-0 md:opacity-0 md:group-hover:max-h-40 md:group-hover:opacity-100 md:group-focus-visible:max-h-40 md:group-focus-visible:opacity-100">
									{role.description}
								</p>

								<p className="mt-4 text-[10px] uppercase tracking-[0.3em] text-white/55 transition-colors group-hover:text-gold-400 group-focus-visible:text-gold-400">
									View heroes →
								</p>
							</div>
						</Link>
					);
				})}
			</div>
		</div>
	);
}
