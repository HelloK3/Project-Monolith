import Link from "next/link";
import type { CSSProperties } from "react";
import GameCard from "@/components/GameCard";
import TiltCard from "@/components/TiltCard";
import { getAffinity, type Card } from "@/data/card-types";

/**
 * A card in the browser grid: the in-game card face, lifting on hover with a
 * lighter version of the card page's tilt and shine.
 *
 * Everything that animates on hover is a transform or an opacity, which the
 * browser can animate on the GPU without redrawing the card. The colored glow
 * is a separate blurred layer that fades in, rather than a drop-shadow filter
 * on the card, which would redraw the whole card on every frame of the tilt.
 */
export default function CardTile({ card }: { card: Card }) {
	const affinity = getAffinity(card.affinity);

	return (
		<Link
			href={`/cards/${card.slug}`}
			aria-label={`${card.name}, ${affinity.name} card`}
			// The hovered card sits above its neighbours. On the way out it keeps
			// that place for half a second, until it has settled back, instead
			// of dropping behind the next card mid-animation.
			className="group relative z-0 block outline-none [transition:z-index_0s_500ms] hover:z-10 hover:[transition:z-index_0s] focus-visible:z-10"
			style={{ "--glow": affinity.color } as CSSProperties}
		>
			<div className="transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:-translate-y-1.5 group-focus-visible:-translate-y-1.5">
				{/* Affinity glow */}
				<div
					aria-hidden="true"
					className="absolute inset-[4%] bg-[var(--glow)] opacity-0 blur-xl transition-opacity duration-500 group-hover:opacity-45 group-focus-visible:opacity-60"
				/>

				<TiltCard strength={0.6} className="relative">
					<GameCard
						card={card}
						shine="hover"
						sizes="(max-width: 768px) 50vw, (max-width: 1280px) 25vw, 17vw"
					/>
				</TiltCard>
			</div>

			{/* Keyboard focus ring */}
			<span
				aria-hidden="true"
				className="pointer-events-none absolute -inset-1.5 hidden border border-white/70 group-focus-visible:block"
			/>
		</Link>
	);
}
