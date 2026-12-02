import Image from "next/image";
import type { CSSProperties } from "react";
import Glyph from "@/components/Glyph";
import { getAffinity, getRarity, type Card } from "@/data/card-types";
import { activationIcon, affinityIcon, attributeIcon } from "@/data/ui-icons";

/**
 * How far each frame's ornaments reach past its main metal line, as a
 * percentage of the card's width ([sides, top and bottom]). The frame is
 * drawn that much bigger than the card so the line itself sits on the card's
 * edge and the diamonds and corner pieces stick out, as they do in game.
 * Measured from the frame images.
 */
const frameOutset: Record<Card["rarity"], [number, number]> = {
	common: [0.7, 0.2],
	uncommon: [1.8, 0.4],
	rare: [2, 2.6],
	epic: [2, 9.2],
};

/** How strong the holographic foil is per rarity, when the card has `shine`. */
const holoStrength: Record<Card["rarity"], number> = {
	common: 0.12,
	uncommon: 0.18,
	rare: 0.26,
	epic: 0.38,
};

type GameCardProps = {
	card: Card;
	sizes: string;
	priority?: boolean;
	className?: string;
	/**
	 * Add the light and foil layers; use inside a TiltCard, which moves the
	 * light. "full" also runs a slow glint across the card at rest, for a card
	 * shown on its own; "hover" leaves it out, for cards in a grid.
	 */
	shine?: "full" | "hover";
};

/**
 * A card drawn the way the game draws it in the deck builder: the card art
 * inside the game's own metal frame (one style per rarity), a dark strip down
 * the left edge in the affinity's color with the affinity glyph and the name
 * running down it, the attribute cost diamonds in the top corner, and the
 * card's effect along the bottom.
 *
 * Everything inside is sized in container query units (cqw, a percentage of
 * the card's width), so the card is the same design at 120px in a fan and at
 * 360px on its own page.
 */
export default function GameCard({ card, sizes, priority = false, className = "", shine }: GameCardProps) {
	const affinity = getAffinity(card.affinity);
	const effect = card.effects[0];
	const [outsetX, outsetY] = frameOutset[card.rarity];

	return (
		<div className={`@container relative aspect-[16/25] ${className}`}>
			{/* Card face, inset so the frame's metal edge sits over its border */}
			<div className="absolute inset-[2.5cqw] overflow-hidden bg-[#0b0d10]">
				<Image
					src={card.art}
					alt=""
					fill
					priority={priority}
					sizes={sizes}
					className="object-cover object-[60%_15%]"
				/>

				{/* Shade under the effect name */}
				<div className="absolute inset-x-0 bottom-0 h-[38%] bg-gradient-to-t from-black/90 via-black/45 to-transparent" />

				{/* Affinity strip */}
				<div
					className="absolute inset-y-0 left-0 flex w-[13cqw] flex-col items-center gap-[3cqw] pt-[3cqw] shadow-[2px_0_6px_rgb(0_0_0/0.5)]"
					style={{
						background: `linear-gradient(to right, color-mix(in srgb, ${affinity.color} 42%, #160c0b), color-mix(in srgb, ${affinity.color} 30%, #0d0807))`,
					}}
				>
					<Glyph src={affinityIcon(affinity.slug)} className="size-[6.5cqw] text-white/75" />
					<p className="text-[6.2cqw] font-light uppercase leading-none tracking-[0.06em] text-white [writing-mode:vertical-rl]">
						{card.name}
					</p>
				</div>

				{/* Costs */}
				<ul className="absolute left-[16cqw] top-[3cqw] space-y-[1.5cqw]">
					{card.costs.map((cost) => {
						const icon = attributeIcon(cost.label);
						return (
							<li key={cost.label} className="flex items-center gap-[2cqw]">
								{icon && (
									<Image src={icon} alt="" width={36} height={36} className="size-[10cqw] drop-shadow-[0_1px_2px_rgb(0_0_0/0.8)]" />
								)}
								<span className="text-[8cqw] font-light leading-none text-white [text-shadow:0_1px_3px_rgb(0_0_0/0.9)]">
									{cost.amount}
								</span>
								<span className="sr-only">{cost.label}</span>
							</li>
						);
					})}
				</ul>

				{/* Rarity, where the game shows the card level */}
				<p className="absolute right-[3.5cqw] top-[4cqw] text-[3.6cqw] uppercase tracking-[0.12em] text-white/80 [text-shadow:0_1px_3px_rgb(0_0_0/0.9)]">
					{getRarity(card.rarity).name}
				</p>

				{/* Light and holographic foil, moved by TiltCard */}
				{shine && (
					<div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ "--holo": holoStrength[card.rarity] } as CSSProperties}>
						<div className="card-holo absolute inset-0" />
						<div className="card-glare absolute inset-0" />
						{shine === "full" && <div className="card-glint absolute inset-0" />}
					</div>
				)}

				{/* Effect */}
				{effect && (
					<p className="absolute bottom-[4cqw] left-[16cqw] right-[3cqw] flex items-center gap-[1.5cqw] text-[4.4cqw] uppercase leading-tight tracking-[0.06em] text-white/90">
						<Glyph src={activationIcon(effect.activation)} className="size-[4.4cqw] text-white/80" />
						<span className="truncate">{effect.name}</span>
					</p>
				)}
			</div>

			{/* The game's frame, stretched with border-image so its corners keep their shape at any size */}
			<div
				aria-hidden="true"
				className="pointer-events-none absolute"
				style={{
					inset: `-${outsetY}cqw -${outsetX}cqw`,
					borderStyle: "solid",
					borderImageSource: `url(/images/ui/frames/${card.rarity}.png)`,
					borderImageSlice: 64,
					borderImageWidth: "14cqw",
					borderImageRepeat: "stretch",
				}}
			/>
		</div>
	);
}
