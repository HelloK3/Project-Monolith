/**
 * A thin rule with a small diamond in the middle, the divider the game uses
 * between a card's title and its effect in tooltips.
 */
export default function DiamondRule({ className = "" }: { className?: string }) {
	return (
		<div aria-hidden="true" className={`flex items-center gap-3 ${className}`}>
			<span className="h-px flex-1 bg-gradient-to-r from-transparent to-white/25" />
			<span className="size-2 rotate-45 border border-white/50" />
			<span className="h-px flex-1 bg-gradient-to-l from-transparent to-white/25" />
		</div>
	);
}
