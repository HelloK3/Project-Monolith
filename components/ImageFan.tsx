import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";

type FanProps = {
	/** One entry per item in the hand, left to right. */
	items: { key: string; content: ReactNode }[];
	/** Width and aspect ratio of each item, e.g. "w-[34%] aspect-square". */
	itemClassName: string;
	/** Spread out on hover of the nearest `group`, or always show spread. */
	spread?: "hover" | "always";
};

// Written out in full (not built from pieces) so Tailwind can find the classes.
const spreadOnHover =
	"[transform:translateX(calc(var(--offset)*48%))_rotate(calc(var(--offset)*5deg))] group-hover:[transform:translateX(calc(var(--offset)*70%))_rotate(calc(var(--offset)*8deg))_translateY(-4%)] group-focus-visible:[transform:translateX(calc(var(--offset)*70%))_rotate(calc(var(--offset)*8deg))_translateY(-4%)]";
// A held hand: the outer cards drop a little (offset squared) so the tops form an arc.
const spreadAlways =
	"[transform:translateX(calc(var(--offset)*62%))_translateY(calc(var(--offset)*var(--offset)*4%))_rotate(calc(var(--offset)*7deg))]";

/**
 * A hand of overlapping items that spreads out when its parent `group` is
 * hovered or focused. Each item's distance from the middle (--offset) drives
 * both its horizontal shift and its tilt, so one CSS rule handles any count.
 */
export function Fan({ items, itemClassName, spread = "hover" }: FanProps) {
	const middle = (items.length - 1) / 2;
	const position = spread === "always" ? spreadAlways : spreadOnHover;

	return (
		<div aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
			{items.map((item, index) => {
				const offset = index - middle;

				return (
					<div
						key={item.key}
						className={`absolute origin-bottom transition-transform duration-500 ease-out ${position} ${itemClassName}`}
						style={{ "--offset": offset, zIndex: 10 - Math.abs(Math.round(offset * 2)) } as CSSProperties}
					>
						{item.content}
					</div>
				);
			})}
		</div>
	);
}

type ImageFanProps = {
	images: { src: string; alt: string }[];
	itemClassName: string;
	sizes: string;
};

/** A Fan of plain framed images, such as hero portraits. */
export default function ImageFan({ images, itemClassName, sizes }: ImageFanProps) {
	return (
		<Fan
			itemClassName={itemClassName}
			items={images.map((image) => ({
				key: image.src,
				content: (
					<div className="relative size-full overflow-hidden border border-white/15 bg-[#111111] shadow-[0_10px_30px_rgb(0_0_0/0.6)]">
						<Image src={image.src} alt={image.alt} fill sizes={sizes} className="object-cover" />
					</div>
				),
			}))}
		/>
	);
}
