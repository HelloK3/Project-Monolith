import Image from "next/image";
import type { CSSProperties } from "react";

type ImageFanProps = {
	images: { src: string; alt: string }[];
	/** Width and aspect ratio of each image, e.g. "w-[34%] aspect-square". */
	itemClassName: string;
	sizes: string;
};

/**
 * A hand of overlapping images that spreads out when its parent `group` is
 * hovered or focused. Each image's distance from the middle (--offset) drives
 * both its horizontal shift and its tilt, so one CSS rule handles any count.
 */
export default function ImageFan({ images, itemClassName, sizes }: ImageFanProps) {
	const middle = (images.length - 1) / 2;

	return (
		<div aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
			{images.map((image, index) => {
				const offset = index - middle;

				return (
					<div
						key={image.src}
						className={`absolute overflow-hidden border border-white/15 bg-[#0b0f14] shadow-[0_10px_30px_rgb(0_0_0/0.6)] transition-transform duration-500 ease-out [transform:translateX(calc(var(--offset)*48%))_rotate(calc(var(--offset)*5deg))] group-hover:[transform:translateX(calc(var(--offset)*70%))_rotate(calc(var(--offset)*8deg))_translateY(-4%)] group-focus-visible:[transform:translateX(calc(var(--offset)*70%))_rotate(calc(var(--offset)*8deg))_translateY(-4%)] ${itemClassName}`}
						style={{ "--offset": offset, zIndex: 10 - Math.abs(Math.round(offset * 2)) } as CSSProperties}
					>
						<Image src={image.src} alt={image.alt} fill sizes={sizes} className="object-cover" />
					</div>
				);
			})}
		</div>
	);
}
