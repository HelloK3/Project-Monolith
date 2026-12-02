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
 * the middle of the screen as current. Wide screens only.
 */
export default function SectionNav() {
	const [current, setCurrent] = useState<string | null>(null);

	useEffect(() => {
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) setCurrent(entry.target.id);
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
			className={`fixed right-6 top-1/2 z-40 hidden -translate-y-1/2 transition-opacity duration-500 xl:block ${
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
										isCurrent ? "text-gold-400" : "text-white/0 group-hover:text-white/60 group-focus-visible:text-white/60"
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
