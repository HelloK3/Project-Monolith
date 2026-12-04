import AmbientVideo from "@/components/AmbientVideo";

/**
 * A full-screen footage panel, laid out like the "Heroes Untethered" panel on
 * Paragon's 2016 website: the clip fills the panel and the heading and copy
 * sit over its darkened left side. On phones the copy sits at the bottom.
 */
export default function GameplaySection() {
	return (
		<section
			id="gameplay"
			className="relative isolate flex min-h-[680px] scroll-mt-16 items-end overflow-hidden bg-black md:min-h-[min(100svh,960px)] md:items-center"
		>
			{/* A loop of ultimate abilities cut from the hero clips */}
			<AmbientVideo
				src="/videos/gameplay.webm"
				poster="/videos/gameplay.jpg"
				lazy
				className="absolute inset-0 -z-20 size-full object-cover"
			/>

			{/* Shade so the copy reads over the footage */}
			<div className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/70 to-black/20 md:bg-gradient-to-r md:from-black/90 md:via-black/55 md:to-black/0" />

			<div className="mx-auto w-full max-w-7xl px-6 pb-20 pt-32 md:py-32">
				<div className="max-w-lg">
					<h2 className="text-4xl font-bold uppercase tracking-wider text-white md:text-6xl">
						See the battle differently.
					</h2>

					<p className="mt-6 text-base leading-8 tracking-[0.08em] text-white/80">
						Paragon brings the MOBA battlefield down to the ground. Fight from a
						third-person perspective, aim your attacks, manage your positioning,
						and use the environment to your advantage.
					</p>

					<p className="mt-4 text-base leading-8 tracking-[0.08em] text-white/80">
						Elevation, terrain, and line of sight can change an encounter in an
						instant. Knowing where you are can be just as important as knowing
						when to attack.
					</p>
				</div>
			</div>

			{/* Credit in the corner, where Paragon's site named the hero on screen */}
			<p className="absolute right-6 top-6 max-w-[70%] text-right text-[11px] uppercase leading-5 tracking-[0.3em] text-white/75 [text-shadow:0_1px_4px_rgb(0_0_0/0.9)] md:bottom-6 md:top-auto md:max-w-md">
				In-game footage · Ultimates from Kwang, Riktor, Shinbi, Sevarog, Wraith, Narbash, Gideon and Twinblast
			</p>
		</section>
	);
}
