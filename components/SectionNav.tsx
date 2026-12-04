"use client";

import { useEffect, useState } from "react";

const sections = [
	{ id: "game", label: "The Game" },
	{ id: "gameplay", label: "Gameplay" },
	{ id: "battlefield", label: "Battlefield" },
	{ id: "objectives", label: "Objective" },
	{ id: "roles", label: "Roles" },
	{ id: "affinities", label: "Cards" },
];

/**
 * The diamond page index from Paragon's website, pinned to the right edge of
 * the home page. An IntersectionObserver marks whichever section is crossing
 * the middle of the screen as current; over the hero, Prepare for Victory and
 * the footer no section is current and the index fades out.
 *
 * It only shows from 1400px wide, where the diamonds clear the 80rem content
 * column. The current section's name stays visible from 2xl, where the label
 * clears it too; below that, names appear on hover and keyboard focus.
 */
export default function SectionNav() {
	const [current, setCurrent] = useState<string | null>(null);

	useEffect(() => {
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					const id = entry.target.id;
					if (entry.isIntersecting) setCurrent(id);
					// Leaving a section without entering another one means the
					// middle of the screen is over the hero, Prepare or the footer.
					else setCurrent((previous) => (previous === id ? null : previous));
				}
			},
			// A thin band across the middle of the viewport.
			{ rootMargin: "-50% 0px -50% 0px" },
		);
		for (const { id } of sections) {
			const element = document.getElementById(id);
			if (element) observer.observe(element);
		}
		return () => observer.disconnect();
	}, []);

	return (
		<nav
			aria-label="Page sections"
			className={`fixed right-6 top-1/2 z-40 hidden -translate-y-1/2 transition-opacity duration-500 min-[1400px]:block ${
				current ? "opacity-100" : "pointer-events-none opacity-0"
			}`}
		>
			<ul className="space-y-3">
				{sections.map(({ id, label }) => {
					const isCurrent = current === id;
					return (
						<li key={id}>
							<a
								href={`#${id}`}
								aria-current={isCurrent ? "location" : undefined}
								className="group flex items-center justify-end gap-3 py-0.5 text-xs tracking-wide"
							>
								<span
									className={`transition-colors ${
										isCurrent
										? "text-transparent group-hover:text-gold-400 group-focus-visible:text-gold-400 2xl:text-gold-400"
										: "text-transparent group-hover:text-white/60 group-focus-visible:text-white/60"
									}`}
								>
									{label}
								</span>
								<span
									className={`size-2.5 rotate-45 border border-gold-400 transition-colors ${
										isCurrent ? "bg-gold-400" : "bg-transparent"
									}`}
								/>
							</a>
						</li>
					);
				})}
			</ul>
		</nav>
	);
}
