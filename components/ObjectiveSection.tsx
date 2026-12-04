import Image from "next/image";
import ObjectiveCarousel from "@/components/ObjectiveCarousel";

/**
 * The objectives as a Paragon-style panel: the lane's defenses as a slideshow
 * over faint jungle art, ending on the two bases and their Cores.
 */
export default function ObjectiveSection() {
	return (
		<section id="objectives" className="relative isolate scroll-mt-16 overflow-hidden bg-[#0b0b0b] px-6 py-24 md:py-32">
			{/* Faint jungle art behind the panel, fading into the page at the edges */}
			<Image
				src="/images/home/jungle.webp"
				alt=""
				fill
				sizes="100vw"
				className="-z-20 object-cover opacity-40"
			/>
			<div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0b0b0b] via-[#0b0b0b]/85 to-[#0b0b0b]/50" />
			<div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#0b0b0b] via-transparent to-[#0b0b0b]" />

			<div className="mx-auto max-w-7xl">
				<ObjectiveCarousel
					heading={
						<>
							<h2 className="text-4xl font-bold uppercase tracking-wider text-white md:text-6xl">
								Push. Destroy. Conquer.
							</h2>

							<p className="mt-6 max-w-xl text-lg leading-8 tracking-[0.08em] text-white/75">
								Every match begins with the same goal: break through the enemy
								defenses and destroy their Core.
							</p>
						</>
					}
				/>

				{/* Final objective: the two bases face off */}
				<div className="relative mt-24 overflow-hidden border border-white/10">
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
