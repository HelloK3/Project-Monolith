import Image from "next/image";
import Link from "next/link";
import AbilityShowcase from "@/components/AbilityShowcase";
import Glyph from "@/components/Glyph";
import HeroStats from "@/components/HeroStats";
import SkinsGallery from "@/components/SkinsGallery";
import type { CompleteHero } from "@/data/heroes";
import { getRole } from "@/data/roles";
import { classIcon, traitIcon } from "@/data/ui-icons";

/** The full hero page: header art, profile, stats, and abilities. */
export default function CompleteHeroProfile({ hero }: { hero: CompleteHero }) {
	return (
		<main className="min-h-screen bg-[#0b0b0b] text-white">
			{/* Hero Header */}
			<section className="relative min-h-[calc(100svh-4rem)] overflow-hidden border-b border-white/10">
				{/* Atmospheric background */}
				<div className="absolute inset-0">
					<Image
						src={hero.background}
						alt=""
						fill
						priority
						className={`object-cover ${hero.artwork ? "object-[35%_center]" : "object-[70%_center]"}`}
						sizes="100vw"
					/>

					{/* Light overall darkening */}
					<div className="absolute inset-0 bg-black/10" />

					{/* Fade toward the bottom */}
					<div className="absolute inset-0 bg-gradient-to-t from-[#0b0b0b] via-transparent to-[#0b0b0b]/30" />

					{/* Without cut-out art, the banner is the hero image: keep the text side readable */}
					{!hero.artwork && (
						<div className="absolute inset-0 bg-gradient-to-r from-[#0b0b0b]/60 via-transparent to-transparent" />
					)}
				</div>

				{/* Hero foreground artwork */}
				{hero.artwork && (
					<div className="absolute inset-y-0 right-0 w-[80%] overflow-hidden">
						<Image
							src={hero.artwork}
							alt={hero.name}
							fill
							priority
							className="object-contain object-right"
							sizes="60vw"
						/>
					</div>
				)}

				{/* Fade artwork into the bottom of the page */}
				{hero.artwork && (
					<div className="absolute inset-0 bg-gradient-to-t from-[#0b0b0b] via-transparent to-[#0b0b0b]/20" />
				)}

				{/* Main content */}
				<div className="relative mx-auto flex min-h-[calc(100svh-4rem)] max-w-7xl items-end px-6 pb-24 md:px-12 md:pb-28">
					<div className="w-full min-w-0 max-w-3xl">
						<Link
							href="/heroes"
							className="mb-12 inline-flex text-xs uppercase tracking-[0.35em] text-white/60 transition-colors hover:text-gold-400"
						>
							← Heroes
						</Link>

						<div className="mb-6 flex items-center gap-4">
							<span className="h-px w-12 bg-gold-400/80" />
							<span className="-ml-4 size-1.5 rotate-45 bg-gold-400" />

							<p className="text-xs uppercase tracking-[0.45em] text-gold-400">
								{getRole(hero.role).name}
							</p>
						</div>

						<h1 className="break-words text-[clamp(2.75rem,14vw,10rem)] font-bold uppercase leading-[0.85] tracking-[0.01em] text-white">
							{hero.name}
						</h1>

						<p className="mt-8 max-w-xl text-base leading-7 text-white/55 md:text-lg">
							{hero.description}
						</p>

						{/* Hero traits, with the game's trait icons */}
						<ul className="mt-10 flex max-w-2xl flex-wrap gap-2">
							{hero.traits.map((trait) => {
								const icon = traitIcon(trait);
								return (
									<li
										key={trait}
										className="flex items-center gap-2.5 border border-white/15 bg-black/40 px-3 py-2 text-[10px] uppercase tracking-[0.28em] text-white/75 backdrop-blur-sm"
									>
										{icon && <Glyph src={icon} className="size-4 text-gold-400" />}
										{trait}
									</li>
								);
							})}
						</ul>
					</div>
				</div>

				{/* Scroll indicator */}
				<div aria-hidden="true" className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-4 md:flex">
					<span className="text-[10px] uppercase tracking-[0.35em] text-white/55">
						Explore Hero
					</span>

					{/* The diamond chevron from Paragon's website */}
					<span className="flex size-9 rotate-45 items-center justify-center border border-gold-400/70">
						<span className="-mt-1 -ml-1 size-2.5 border-b border-r border-gold-400" />
					</span>
				</div>
			</section>

			{/* Hero Overview */}
			<section className="border-b border-white/10 px-6 py-20 md:px-12 md:py-28">
				<div className="mx-auto max-w-7xl">
					{/* Overview + Hero Profile */}
					<div className="grid gap-16 lg:grid-cols-[1fr_420px] lg:gap-24">
						{/* Description */}
						<div>
							<p className="text-xs uppercase tracking-[0.3em] text-gold-400">
								Overview
							</p>

							<h2 className="mt-5 text-5xl font-bold uppercase tracking-wide md:text-6xl">
								Know the hero.
							</h2>

							<p className="mt-8 max-w-2xl text-lg leading-8 text-white/50">
								Understand {hero.name}&apos;s strengths, combat profile, and
								core statistics before taking them into battle.
							</p>
						</div>

						{/* Hero Profile */}
						<div className="border border-white/10 bg-[#111111]">
							<div className="border-b border-white/10 px-6 py-5">
								<p className="text-xs uppercase tracking-[0.3em] text-white/55">
									Hero Profile
								</p>
							</div>

							<div className="grid grid-cols-2">
								{/* Role */}
								<div className="border-b border-r border-white/10 p-6">
									<p className="text-[10px] uppercase tracking-[0.3em] text-white/55">
										Role
									</p>

									<p className="mt-3 text-lg font-semibold uppercase tracking-wide text-white">
										{getRole(hero.role).name}
									</p>
								</div>

								{/* Class */}
								<div className="border-b border-white/10 p-6">
									<p className="text-[10px] uppercase tracking-[0.3em] text-white/55">
										Class
									</p>

									<p className="mt-3 flex items-center gap-2.5 text-lg font-semibold uppercase tracking-wide text-white">
										{classIcon(hero.heroClass) && (
											<Glyph src={classIcon(hero.heroClass)!} className="size-5 text-gold-400" />
										)}
										{hero.heroClass}
									</p>
								</div>

								{/* Difficulty */}
								<div className="border-r border-white/10 p-6">
									<p className="text-[10px] uppercase tracking-[0.3em] text-white/55">
										Difficulty
									</p>

									<p className="mt-3 text-lg font-semibold uppercase tracking-wide text-white">
										{hero.difficulty ?? "—"}
									</p>
								</div>

								{/* Position */}
								<div className="p-6">
									<p className="text-[10px] uppercase tracking-[0.3em] text-white/55">
										Position
									</p>

									<p className="mt-3 text-lg font-semibold uppercase tracking-wide text-white">
										{hero.position}
									</p>
								</div>
							</div>
						</div>
					</div>
					{/* Base Stats */}
					<div className="mt-16">
						<HeroStats hero={hero} />
					</div>
				</div>
			</section>

			{/* Abilities */}
			<section className="border-b border-white/10 px-6 py-20 md:px-12 md:py-28">
				<div className="mx-auto max-w-7xl">
					{/* Section heading */}
					<div className="mb-12">
						<p className="text-xs uppercase tracking-[0.3em] text-gold-400">
							Abilities
						</p>

						<h2 className="mt-4 text-5xl font-bold uppercase tracking-wide md:text-6xl">
							Master the hero.
						</h2>

						<p className="mt-6 max-w-2xl text-lg leading-8 text-white/50">
							Explore abilities, mechanics, damage values, cooldowns, and
							additional details.
						</p>
					</div>
					<AbilityShowcase abilities={hero.abilities} />
				</div>
			</section>

			{/* Skins */}
			{hero.skins && hero.skins.length > 0 && (
				<section className="border-b border-white/10 px-6 py-20 md:px-12 md:py-28">
					<div className="mx-auto max-w-7xl">
						<div className="mb-12">
							<p className="text-xs uppercase tracking-[0.3em] text-gold-400">
								Skins
							</p>

							<h2 className="mt-4 text-5xl font-bold uppercase tracking-wide md:text-6xl">
								Change the look.
							</h2>
						</div>

						<SkinsGallery heroName={hero.name} skins={hero.skins} />
					</div>
				</section>
			)}
		</main>
	);
}
