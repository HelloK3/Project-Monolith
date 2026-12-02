import RoleBrowser, { type RoleEntry } from "@/components/RoleBrowser";
import type { MapArea } from "@/components/MapLayer";
import { heroes } from "@/data/heroes";
import { roles, type RoleSlug } from "@/data/roles";

// Where each role plays, the way out of base the draft screen points it,
// and three heroes who play it.
const roleDetails: Record<RoleSlug, { area: MapArea; route: string; heroes: string[] }> = {
	offlane: {
		area: "left",
		route: "Out through an outer gate to the solo lane, where you hold your ground alone.",
		heroes: ["kwang", "sevarog", "aurora"],
	},
	mid: {
		area: "mid",
		route: "Straight down the middle, the shortest road to the enemy base.",
		heroes: ["gideon", "countess", "shinbi"],
	},
	jungle: {
		area: "jungle",
		route: "Through either inner gate, into the paths and camps between the lanes.",
		heroes: ["khaimera", "grux", "rampage"],
	},
	carry: {
		area: "right",
		route: "Out through the opposite outer gate, into the duo lane.",
		heroes: ["sparrow", "twinblast", "murdock"],
	},
	support: {
		area: "right",
		route: "Out beside your carry, to protect them in the duo lane.",
		heroes: ["muriel", "narbash", "phase"],
	},
};

export default function RolesSection() {
	// Only what the cards need is sent to the browser.
	const entries: RoleEntry[] = roles.map((role) => ({
		slug: role.slug,
		name: role.name,
		shortName: role.shortName,
		description: role.description,
		...roleDetails[role.slug],
		heroes: roleDetails[role.slug].heroes.flatMap((slug) => {
			const hero = heroes.find((h) => h.slug === slug);
			return hero?.status === "complete" ? [{ slug, portrait: hero.portrait }] : [];
		}),
	}));

	return (
		<section id="roles" className="scroll-mt-16 bg-[#0b0b0b] px-6 py-24 md:py-32">
			<div className="mx-auto max-w-7xl">
				<div className="mb-16 max-w-3xl">
					<p className="mb-4 text-sm uppercase tracking-[0.4em] text-gold-400">The Roles</p>

					<h2 className="text-4xl font-bold uppercase tracking-wider text-white md:text-6xl">
						Every position matters.
					</h2>

					<p className="mt-6 text-lg leading-8 text-white/60">
						Five players, five positions. Each one leaves base by its own road, and
						knowing yours, and how it supports the rest of the team, is how
						matches are won.
					</p>
				</div>

				<RoleBrowser roles={entries} />
			</div>
		</section>
	);
}
