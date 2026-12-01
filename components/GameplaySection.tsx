import AmbientVideo from "@/components/AmbientVideo";

export default function GameplaySection() {
	return (
		<section id="gameplay" className="scroll-mt-16 relative overflow-hidden bg-[#0b0f14] px-6 py-24 md:py-32">
			<div className="mx-auto grid max-w-7xl items-center gap-16 md:grid-cols-2">
				{/* Text */}
				<div>
					<p className="mb-4 text-sm uppercase tracking-[0.4em] text-amber-400">
						The Perspective
					</p>

					<h2 className="text-4xl font-bold uppercase tracking-wider text-white md:text-6xl">
						See the battle differently.
					</h2>

					<p className="mt-6 text-lg leading-8 text-white/60">
						Paragon brings the MOBA battlefield down to the ground. Fight from a
						third-person perspective, aim your attacks, manage your positioning,
						and use the environment to your advantage.
					</p>

					<p className="mt-4 text-lg leading-8 text-white/60">
						Elevation, terrain, and line of sight can change an encounter in an
						instant. Knowing where you are can be just as important as knowing
						when to attack.
					</p>
				</div>

				{/* Gameplay: a loop of ultimate abilities cut from the hero clips */}
				<figure>
					<div className="relative aspect-video overflow-hidden border border-white/10 bg-white/[0.03]">
						<AmbientVideo
							src="/videos/gameplay.webm"
							poster="/videos/gameplay.jpg"
							lazy
							className="absolute inset-0 h-full w-full object-cover"
						/>

						<div className="absolute bottom-0 left-0 h-px w-1/3 bg-amber-400" />
					</div>

					<figcaption className="mt-4 text-[10px] uppercase tracking-[0.3em] text-white/55">
						In-game footage · Ultimates from Kwang, Riktor, Shinbi, Sevarog, Wraith, Narbash, Gideon and Twinblast
					</figcaption>
				</figure>
			</div>
		</section>
	);
}
