import Image from "next/image";
import Link from "next/link";
import MapLayer, { type MapArea } from "@/components/MapLayer";
import { heroes } from "@/data/heroes";
import { roles, type RoleSlug } from "@/data/roles";

// Where each role plays on the map, and three heroes who play it.
const roleDetails: Record<RoleSlug, { area: MapArea; heroes: string[] }> = {
	offlane: { area: "left", heroes: ["kwang", "sevarog", "aurora"] },
	mid: { area: "mid", heroes: ["gideon", "countess", "shinbi"] },
	jungle: { area: "jungle", heroes: ["khaimera", "grux", "rampage"] },
	carry: { area: "right", heroes: ["sparrow", "twinblast", "murdock"] },
	support: { area: "right", heroes: ["muriel", "narbash", "phase"] },
};

function featuredHeroes(slugs: string[]) {
	return slugs.flatMap((slug) => {
		const hero = heroes.find((h) => h.slug === slug);
		return hero?.status === "complete" ? [hero] : [];
	});
}

export default function RolesSection() {
	return (
		<section id="roles" className="scroll-mt-16 bg-[#0b0b0b] px-6 py-24 md:py-32">
			<div className="mx-auto max-w-7xl">
				{/* Heading */}
				<div className="mb-16 max-w-3xl">
					<p className="mb-4 text-sm uppercase tracking-[0.4em] text-gold-400">
						The Roles
					</p>

					<h2 className="text-4xl font-bold uppercase tracking-wider text-white md:text-6xl">
						Every position matters.
					</h2>

					<p className="mt-6 text-lg leading-8 text-white/60">
						Every player has a role to play. Understanding your position,
						responsibilities, and relationship with the rest of your team is
						essential to controlling the battlefield.
					</p>
				</div>

				{/* Role cards: each one opens the hero roster filtered to that role */}
				<div className="grid gap-px bg-white/10 md:grid-cols-5">
					{roles.map((role, index) => (
						<Link
							key={role.slug}
							href={`/heroes?role=${role.slug}`}
							className="group relative flex flex-col justify-between gap-8 overflow-hidden bg-[#111111] p-6 transition-all duration-300 hover:bg-[#111820] focus-visible:bg-[#111820] focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-gold-400 md:min-h-80"
						>
							{/* Where the role plays, with three of its heroes */}
							<div className="relative -mx-6 -mt-6 mb-2 aspect-[16/9] overflow-hidden border-b border-white/10 md:aspect-square">
								<div className="absolute inset-[6%] opacity-70 transition-opacity duration-500 group-hover:opacity-35 group-focus-visible:opacity-35">
									<MapLayer
										lit={{ [roleDetails[role.slug].area]: 1 }}
										mapOpacity={0.55}
										sizes="(max-width: 768px) 60vw, 220px"
										className="h-full w-auto mx-auto"
									/>
								</div>

								<div className="absolute inset-x-0 bottom-4 flex justify-center">
									{featuredHeroes(roleDetails[role.slug].heroes).map((hero) => (
										<div
											key={hero.slug}
											className="relative -mx-2 aspect-square w-[18%] md:w-[28%] overflow-hidden border border-white/20 bg-[#111111] shadow-[0_6px_20px_rgb(0_0_0/0.7)] transition-all duration-500 ease-out group-hover:mx-1 group-hover:-translate-y-2 group-focus-visible:mx-1 group-focus-visible:-translate-y-2"
										>
											<Image src={hero.portrait} alt="" fill sizes="80px" className="object-cover" />
										</div>
									))}
								</div>
							</div>

							{/* Number */}
							<div className="flex items-center justify-between">
								<span className="text-xs tracking-[0.3em] text-gold-400">
									{String(index + 1).padStart(2, "0")}
								</span>

								<span className="text-xs tracking-widest text-white/55 transition-colors group-hover:text-gold-400/60 group-focus-visible:text-gold-400/60">
									{role.shortName}
								</span>
							</div>

							{/* Role Name */}
							<div>
								<div className="mb-4 h-px w-8 bg-gold-400/50 transition-all duration-300 group-hover:w-16 group-hover:bg-gold-400 group-focus-visible:w-16 group-focus-visible:bg-gold-400" />

								<h3 className="text-xl font-semibold uppercase tracking-wide text-white">
									{role.name}
								</h3>

								{/* Always visible on touch-sized screens; revealed on hover or keyboard focus on desktop */}
								<p className="mt-3 overflow-hidden text-sm leading-6 text-white/50 transition-all duration-300 md:max-h-0 md:opacity-0 md:group-hover:max-h-40 md:group-hover:opacity-100 md:group-focus-visible:max-h-40 md:group-focus-visible:opacity-100">
									{role.description}
								</p>

								<p className="mt-4 text-[10px] uppercase tracking-[0.3em] text-white/55 transition-colors group-hover:text-gold-400 group-focus-visible:text-gold-400">
									View heroes →
								</p>
							</div>
						</Link>
					))}
				</div>

				{/* Team Composition */}
				<div className="mt-12 border border-white/10 bg-white/[0.02] p-8 md:p-10">
					<div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
						<div>
							<p className="text-sm uppercase tracking-[0.3em] text-gold-400">
								Team Composition
							</p>

							<h3 className="mt-3 text-3xl font-semibold uppercase tracking-wide text-white">
								Five players. One objective.
							</h3>
						</div>

						<div className="flex flex-wrap gap-3">
							{roles.map((role) => (
								<span
									key={role.slug}
									className="border border-white/10 px-4 py-2 text-xs uppercase tracking-widest text-white/50"
								>
									{role.shortName}
								</span>
							))}
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
