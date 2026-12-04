"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { usePrefersReducedMotion } from "@/components/AmbientVideo";

type CyclingImageProps = {
	images: { src: string; label: string }[];
	sizes: string;
	/** Milliseconds each image stays on screen. */
	interval?: number;
};

/**
 * Cross-fades through a set of images with a small caption naming the current
 * one. Stays on the first image for visitors who prefer reduced motion.
 */
export default function CyclingImage({ images, sizes, interval = 2600 }: CyclingImageProps) {
	const [index, setIndex] = useState(0);
	const reduceMotion = usePrefersReducedMotion();

	useEffect(() => {
		if (reduceMotion) return;
		const timer = setInterval(() => setIndex((i) => (i + 1) % images.length), interval);
		return () => clearInterval(timer);
	}, [reduceMotion, images.length, interval]);

	const shown = reduceMotion ? 0 : index;

	return (
		<>
			{images.map((image, i) => (
				<Image
					key={image.src}
					src={image.src}
					alt=""
					fill
					sizes={sizes}
					className={`object-cover transition-opacity duration-700 ${i === shown ? "opacity-100" : "opacity-0"}`}
				/>
			))}

			<p
				aria-hidden="true"
				className="absolute bottom-3 right-3 bg-black/60 px-2 py-1 text-[10px] uppercase tracking-[0.25em] text-white/75"
			>
				{images[shown].label}
			</p>
		</>
	);
}
