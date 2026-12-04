import Image from "next/image";
import Link from "next/link";
import { heroes } from "@/data/heroes";

// Faces that hold up as tall slices. The last two are hidden on phones.
const faces = ["twinblast", "gideon", "sparrow", "countess", "grux", "aurora", "khaimera"];

/**
 * The closing section, after the "Prepare for Victory" screen on Paragon's
 * 2016 website: a wall of hero faces cut into tall slices behind a big
 * call to action. Each slice links to its hero; hovering one widens and
 * lights it (flex-grow animates, so its neighbours make room).
 */
export default function PrepareSection() {
	const slices = faces.flatMap((slug) => {
		const hero = heroes.find((h) => h.slug === slug);
		return hero?.status === "complete" ? [hero] : [];
	});

	return (
		<section aria-labelledby="prepare-heading" className="relative flex min-h-[80svh] overflow-hidden border-t border-white/10 bg-black">
			{/* Face slices */}
			<ul className="absolute inset-0 flex">
				{slices.map((hero, index) => (
					<li
						key={hero.slug}
						className={`group/slice relative flex-1 border-l border-black transition-[flex-grow] duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] first:border-l-0 hover:grow-[1.9] focus-within:grow-[1.9] ${
							index >= 5 ? "hidden md:block" : ""
						}`}
					>
						<Link href={`/heroes/${hero.slug}`} className="absolute inset-0 outline-none" aria-label={hero.name}>
							<Image
								src={hero.portrait}
								alt=""
								fill
								sizes="(max-width: 768px) 25vw, 15vw"
								className="object-cover object-[50%_20%] brightness-[0.4] saturate-[0.8] transition-[filter,transform] duration-700 group-hover/slice:scale-105 group-hover/slice:brightness-90 group-hover/slice:saturate-100 group-focus-within/slice:brightness-90"
							/>
							<span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent px-3 pb-5 pt-16 text-center text-[11px] uppercase tracking-[0.3em] text-white opacity-0 transition-opacity duration-500 group-hover/slice:opacity-100 group-focus-within/slice:opacity-100">
								{hero.name}
							</span>
						</Link>
					</li>
				))}
			</ul>

			{/* Shade behind the title so it reads over any face */}
			<div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgb(0_0_0/0.65),transparent_65%)]" />

			{/* Call to action. Only the button takes the mouse, so the slices stay hoverable around it. */}
			<div className="pointer-events-none relative mx-auto flex max-w-3xl flex-col items-center justify-center px-6 py-24 text-center">
				<h2
					id="prepare-heading"
					className="text-6xl font-bold uppercase leading-[0.9] tracking-[0.08em] text-white [text-shadow:0_4px_30px_rgb(0_0_0/0.8)] md:text-8xl"
				>
					Prepare
					<br />
					for victory
				</h2>
				<p className="mt-6 max-w-md text-balance text-base tracking-[0.06em] text-white/80 [text-shadow:0_2px_12px_rgb(0_0_0/0.9)]">
					Meet {heroes.length} heroes, then forge the deck that carries yours.
				</p>
				<div className="pointer-events-auto mt-10 flex flex-wrap justify-center gap-3">
					<Link
						href="/heroes"
						className="border-2 border-gold-400 bg-black/50 px-8 py-4 text-xs font-semibold uppercase tracking-[0.35em] text-white backdrop-blur-sm transition-colors hover:bg-gold-400 hover:text-black"
					>
						Choose a hero
					</Link>
					<Link
						href="/deck"
						className="border-2 border-white/25 bg-black/50 px-8 py-4 text-xs font-semibold uppercase tracking-[0.35em] text-white/85 backdrop-blur-sm transition-colors hover:border-white/60 hover:text-white"
					>
						Build a deck
					</Link>
				</div>
			</div>
		</section>
	);
}
