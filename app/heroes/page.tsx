import type { Metadata } from "next";
import Link from "next/link";
import HeroSelect, { type HeroOption } from "@/components/HeroSelect";
import { heroes } from "@/data/heroes";
import { getRole, isRoleSlug, roles } from "@/data/roles";

export const metadata: Metadata = {
	title: "Heroes",
};

type HeroesPageProps = {
	searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

// The active filter lives in the URL (?role=jungle) instead of component
// state, so filtered views can be linked to, survive a refresh, work with the
// back button, and need no client-side JavaScript.
export default async function HeroesPage({ searchParams }: HeroesPageProps) {
	const { role } = await searchParams;
	const activeRole = isRoleSlug(role) ? role : null;

	const visibleHeroes = activeRole
		? heroes.filter((hero) => hero.role === activeRole)
		: heroes;

	const options: HeroOption[] = visibleHeroes.map((hero) => {
		const base = {
			slug: hero.slug,
			name: hero.name,
			role: getRole(hero.role).name,
			// Number by position in the full roster so a hero keeps the same
			// number when the list is filtered.
			number: heroes.indexOf(hero) + 1,
		};
		if (hero.status !== "complete") return { ...base, traits: [] };

		return {
			...base,
			portrait: hero.portrait,
			background: hero.background,
			description: hero.description,
			traits: hero.traits,
			ratings: [
				{ label: "Basic Attack", value: hero.stats.basicAttack },
				{ label: "Ability Attack", value: hero.stats.abilityAttack },
				{ label: "Durability", value: hero.stats.durability },
				{ label: "Mobility", value: hero.stats.mobility },
			],
		};
	});

	const filters = [
		{ label: "All", href: "/heroes", isActive: activeRole === null },
		...roles.map((r) => ({
			label: r.name,
			href: `/heroes?role=${r.slug}`,
			isActive: activeRole === r.slug,
		})),
	];

	return (
		<main className="min-h-screen bg-[#0b0b0b] text-white">
			{/* Header */}
			<section className="relative overflow-hidden border-b border-white/10 px-6 pb-16 pt-32 md:px-12 md:pb-20 md:pt-40">
				<div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgb(219_189_104/0.08),transparent_60%)]" />
				<div className="relative mx-auto max-w-7xl">
					<p className="mb-5 text-sm uppercase tracking-[0.4em] text-gold-400">
						The Heroes
					</p>

					<h1 className="max-w-4xl text-6xl font-bold uppercase tracking-wide md:text-8xl">
						Choose your hero.
					</h1>

					<p className="mt-8 max-w-2xl text-lg leading-8 text-white/50">
						Explore the heroes of Paragon v45, their roles, abilities, and
						unique ways of shaping the battlefield.
					</p>
				</div>
			</section>

			{/* Hero Gallery */}
			<section className="px-6 py-16 md:px-12 md:py-20">
				<div className="mx-auto max-w-7xl">
					<div className="mb-10 flex flex-col gap-6 border-b border-white/10 pb-6 md:flex-row md:items-end md:justify-between">
						<div>
							<p className="text-xs uppercase tracking-[0.3em] text-white/55">
								Roster
							</p>

							<h2 className="mt-2 text-2xl font-semibold uppercase tracking-wide">
								{activeRole ? getRole(activeRole).name : "All Heroes"}
								<span className="ml-3 text-base font-normal text-white/55">
									{visibleHeroes.length}
								</span>
							</h2>
						</div>

						<nav aria-label="Filter heroes by role" className="flex flex-wrap gap-2">
							{filters.map((filter) => (
								<Link
									key={filter.label}
									href={filter.href}
									scroll={false}
									aria-current={filter.isActive ? "page" : undefined}
									className={`flex items-center gap-2 border px-4 py-2 text-xs uppercase tracking-widest transition-colors ${
										filter.isActive
											? "border-gold-400/60 bg-gold-400/10 text-gold-400"
											: "border-white/10 text-white/50 hover:border-gold-400/50 hover:text-gold-400"
									}`}
								>
									<span
										aria-hidden="true"
										className={`size-1.5 rotate-45 ${filter.isActive ? "bg-gold-400" : "border border-current"}`}
									/>
									{filter.label}
								</Link>
							))}
						</nav>
					</div>

					{visibleHeroes.length > 0 ? (
						<HeroSelect key={activeRole ?? "all"} heroes={options} />
					) : (
						<div className="border border-white/10 bg-[#111111] px-8 py-16 text-center">
							<p className="text-sm uppercase tracking-[0.3em] text-white/60">
								No {activeRole && getRole(activeRole).name} heroes added yet
							</p>

							<Link
								href="/heroes"
								scroll={false}
								className="mt-6 inline-flex text-xs uppercase tracking-[0.3em] text-gold-400 transition-colors hover:text-gold-300"
							>
								Show all heroes →
							</Link>
						</div>
					)}
				</div>
			</section>
		</main>
	);
}
