import Link from "next/link";
import AmbientVideo from "@/components/AmbientVideo";

export default function HeroSection() {
	return (
		<section className="relative min-h-[calc(100svh-4rem)] overflow-hidden">
			{/* Background video */}
			<AmbientVideo
				src="/videos/sparrow.webm"
				poster="/videos/sparrow.jpg"
				preload="auto"
				className="absolute inset-0 h-full w-full object-cover"
			/>

			{/* Shade the left side, where the text sits, and the bottom edge */}
			<div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />
			<div className="absolute inset-0 bg-gradient-to-t from-[#0b0f14] via-transparent to-transparent" />

			{/* Hero Content, left-aligned like Paragon's own site */}
			<div className="relative z-10 mx-auto flex min-h-[calc(100svh-4rem)] max-w-7xl items-center px-6 md:px-12">
				<div className="max-w-3xl">
					<p className="mb-6 flex items-center gap-4 text-sm uppercase tracking-[0.4em] text-gold-400">
						<span className="h-px w-10 bg-gold-400" />
						Paragon v45 Reference
					</p>

					<h1 className="text-[clamp(4.5rem,16vw,11rem)] font-bold uppercase leading-[0.85] tracking-[0.06em] text-white">
						Monolith
					</h1>

					<p className="mt-8 max-w-xl text-lg leading-8 tracking-[0.04em] text-white/80">
						Explore the heroes, gameplay, abilities, and systems of the original
						Paragon experience.
					</p>

					<div className="mt-10 flex flex-wrap gap-3">
						<Link
							href="/heroes"
							className="bg-gold-400 px-7 py-4 text-xs font-semibold uppercase tracking-[0.3em] text-black transition-colors hover:bg-gold-300"
						>
							Choose a hero
						</Link>
						<Link
							href="/cards"
							className="border border-gold-400/60 bg-black/30 px-7 py-4 text-xs font-semibold uppercase tracking-[0.3em] text-gold-300 backdrop-blur-sm transition-colors hover:border-gold-300 hover:text-white"
						>
							Browse the cards
						</Link>
					</div>
				</div>
			</div>

			{/* Scroll cue: the diamond chevron from Paragon's site */}
			<a
				href="#game"
				aria-label="Scroll to the game overview"
				className="absolute bottom-10 right-8 z-10 hidden size-12 rotate-45 items-center justify-center border border-gold-400/70 transition-colors hover:bg-gold-400/10 md:flex"
			>
				<span className="-ml-1 -mt-1 size-3 border-b border-r border-gold-400" />
			</a>
		</section>
	);
}
