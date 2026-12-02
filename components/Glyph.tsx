import type { CSSProperties } from "react";

type GlyphProps = {
	/** A white-on-transparent icon from public/images/ui. */
	src: string;
	className?: string;
	style?: CSSProperties;
};

/**
 * Draws one of the game's white UI glyphs in the current text color. The
 * PNG is used as a mask over a block filled with `currentColor`, so the same
 * file can be gold in one place and grey in another, and it follows hover
 * colors like text does. Decorative: pair it with a visible label.
 */
export default function Glyph({ src, className = "", style }: GlyphProps) {
	return (
		<span
			aria-hidden="true"
			className={`inline-block shrink-0 bg-current ${className}`}
			style={{
				maskImage: `url(${src})`,
				WebkitMaskImage: `url(${src})`,
				maskSize: "contain",
				WebkitMaskSize: "contain",
				maskRepeat: "no-repeat",
				WebkitMaskRepeat: "no-repeat",
				maskPosition: "center",
				WebkitMaskPosition: "center",
				...style,
			}}
		/>
	);
}
