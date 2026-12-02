"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { usePrefersReducedMotion } from "@/components/AmbientVideo";

/** Largest tilt in degrees, at the card's edges. Kept small on purpose. */
const maxTiltX = 7;
const maxTiltY = 9;

/**
 * How quickly the card catches up with the mouse, in milliseconds: roughly
 * how long it takes to cover two thirds of the remaining distance. Higher
 * feels heavier and smoother.
 */
const lag = 170;

/** Where the card rests: flat, with the light a little above center. */
const rest = { rx: 0, ry: 0, mx: 50, my: 30 };
type Pose = typeof rest;

/**
 * Tilts its child toward the mouse, as if the card were being held, and
 * tells the card where the light is (--mx / --my) so its shine follows the
 * pointer.
 *
 * The mouse only sets a target pose. A requestAnimationFrame loop then eases
 * the card toward that target every frame, so entering a card, crossing it
 * quickly or leaving it never makes it snap: it glides to where the mouse is
 * and settles back when the mouse goes. The easing uses the real time between
 * frames, so it feels the same on 60Hz and 120Hz screens, and the loop stops
 * once the card has settled. Values go straight into CSS variables, so React
 * doesn't re-render while the mouse moves.
 *
 * Visitors who prefer reduced motion get the moving shine but no tilt. Touch
 * is left alone so swiping still scrolls the page.
 */
export default function TiltCard({
	children,
	className = "",
	strength = 1,
}: {
	children: ReactNode;
	className?: string;
	/** Scales the tilt: 1 for a card shown on its own, less for cards in a grid. */
	strength?: number;
}) {
	const stageRef = useRef<HTMLDivElement>(null);
	const cardRef = useRef<HTMLDivElement>(null);
	const frameRef = useRef(0);
	const lastTimeRef = useRef(0);
	const targetRef = useRef<Pose>({ ...rest });
	const currentRef = useRef<Pose>({ ...rest });
	const reduceMotion = usePrefersReducedMotion();

	// Stop the loop if the card unmounts mid-animation.
	useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

	function step(time: number) {
		const card = cardRef.current;
		if (!card) return;

		const elapsed = lastTimeRef.current ? Math.min(time - lastTimeRef.current, 64) : 16;
		lastTimeRef.current = time;
		const blend = 1 - Math.exp(-elapsed / lag);

		const current = currentRef.current;
		const target = targetRef.current;
		let settled = true;
		for (const key of Object.keys(current) as (keyof Pose)[]) {
			current[key] += (target[key] - current[key]) * blend;
			if (Math.abs(target[key] - current[key]) > 0.01) settled = false;
			else current[key] = target[key];
		}

		card.style.setProperty("--rx", `${current.rx}deg`);
		card.style.setProperty("--ry", `${current.ry}deg`);
		card.style.setProperty("--mx", `${current.mx}%`);
		card.style.setProperty("--my", `${current.my}%`);

		if (settled) {
			frameRef.current = 0;
			lastTimeRef.current = 0;
			// Done moving: let the browser drop the card's own compositing layer.
			delete card.dataset.moving;
		} else {
			frameRef.current = requestAnimationFrame(step);
		}
	}

	function animate() {
		if (cardRef.current) cardRef.current.dataset.moving = "";
		if (!frameRef.current) frameRef.current = requestAnimationFrame(step);
	}

	function handleMove(event: PointerEvent<HTMLDivElement>) {
		if (event.pointerType === "touch") return;
		const card = cardRef.current;
		const stage = stageRef.current;
		if (!card || !stage) return;

		// Measure the stage, which never moves, rather than the card: the card's
		// box shifts as it tilts and grows, which would feed back into the angle.
		const rect = stage.getBoundingClientRect();
		// 0 to 1 across the card, from the top left corner.
		const x = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
		const y = Math.min(Math.max((event.clientY - rect.top) / rect.height, 0), 1);
		const tilt = reduceMotion ? 0 : strength;

		targetRef.current = {
			// Pointer at the top tips the top edge away; at the right, the right edge.
			rx: (0.5 - y) * 2 * maxTiltX * tilt,
			ry: (x - 0.5) * 2 * maxTiltY * tilt,
			mx: x * 100,
			my: y * 100,
		};
		card.dataset.active = "";
		animate();
	}

	function handleLeave() {
		const card = cardRef.current;
		if (!card) return;
		targetRef.current = { ...rest };
		delete card.dataset.active;
		animate();
	}

	return (
		<div
			ref={stageRef}
			onPointerMove={handleMove}
			onPointerLeave={handleLeave}
			className={`[perspective:1000px] ${className}`}
		>
			<div ref={cardRef} className="card-tilt">
				{children}
			</div>
		</div>
	);
}
