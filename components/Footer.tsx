import Link from "next/link";
import { site } from "@/data/site";

export default function Footer() {
	return (
		<footer className="border-t border-white/10 bg-[#080808] text-white">
			<div className="mx-auto max-w-7xl px-6 py-16 md:px-12 md:py-20">
				<div className={`grid gap-12 ${site.discordUrl ? "md:grid-cols-[1.5fr_1fr_1fr]" : "md:grid-cols-[2fr_1fr]"}`}>
					{/* Brand */}
					<div>
						<p className="font-display text-4xl font-bold uppercase tracking-[0.2em]">
							Monolith
						</p>

						<p className="mt-5 max-w-sm text-sm leading-7 text-white/60">
							A community-built resource dedicated to the Monolith project and
							the community helping bring it back.
						</p>

						<div className="mt-8 h-px w-12 bg-gold-400" />

						<p className="mt-4 text-[10px] uppercase tracking-[0.3em] text-white/55">
							Built for the community. Built for the game.
						</p>
					</div>

					{/* Explore */}
					<div>
						<p className="text-[10px] uppercase tracking-[0.3em] text-gold-400">
							Explore
						</p>

						{/* Pages first, in navbar order, then the home page's sections in page order */}
						<nav className="mt-3 flex flex-col">
							<Link href="/heroes" className="py-3 text-sm text-white/50 transition-colors hover:text-white md:py-2">
								Heroes
							</Link>
							<Link href="/cards" className="py-3 text-sm text-white/50 transition-colors hover:text-white md:py-2">
								Cards
							</Link>
							<Link href="/deck" className="py-3 text-sm text-white/50 transition-colors hover:text-white md:py-2">
								Deck Builder
							</Link>
							<Link href="/#gameplay" className="py-3 text-sm text-white/50 transition-colors hover:text-white md:py-2">
								Gameplay
							</Link>
							<Link href="/#battlefield" className="py-3 text-sm text-white/50 transition-colors hover:text-white md:py-2">
								Battlefield
							</Link>
							<Link href="/#objectives" className="py-3 text-sm text-white/50 transition-colors hover:text-white md:py-2">
								Objectives
							</Link>
							<Link href="/#roles" className="py-3 text-sm text-white/50 transition-colors hover:text-white md:py-2">
								Roles
							</Link>
						</nav>
					</div>

					{/* Community (hidden until there's a real Discord invite to link to) */}
					{site.discordUrl && (
						<div>
							<p className="text-[10px] uppercase tracking-[0.3em] text-gold-400">
								Community
							</p>

							<div className="mt-6">
								<a
									href={site.discordUrl}
									target="_blank"
									rel="noopener noreferrer"
									className="group inline-flex items-center gap-3 border border-white/10 px-5 py-3 text-sm uppercase tracking-[0.15em] text-white/70 transition-all hover:border-gold-400/40 hover:text-white"
								>
									<span>Join the Discord</span>

									<span className="text-gold-400 transition-transform duration-300 group-hover:translate-x-1">
										→
									</span>
								</a>

								<p className="mt-4 max-w-xs text-xs leading-6 text-white/55">
									Connect with the community, follow development, and help shape
									the future of Monolith.
								</p>
							</div>
						</div>
					)}
				</div>

				{/* Bottom bar */}
				<div className="mt-16 flex flex-col gap-4 border-t border-white/10 pt-6 text-[10px] uppercase tracking-[0.25em] text-white/55 md:flex-row md:items-center md:justify-between">
					<p>© 2026 Monolith Community Project</p>

					<p>Community resource • Unofficial project site</p>
				</div>
			</div>
		</footer>
	);
}
