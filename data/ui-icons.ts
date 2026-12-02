/**
 * Paths to the game's UI icons in public/images/ui (copied there by
 * scripts/import-ui-art.py), looked up by the labels the card and hero data
 * already use. Each lookup returns undefined when there's no matching icon,
 * so callers can fall back to text.
 */

const slug = (label: string) => label.toLowerCase().replace(/[^a-z]+/g, "-");

/** Card costs: the orange, green and purple diamonds, plus gold. */
const attributeIcons: Record<string, string> = {
	agility: "/images/ui/attributes/dexterity.png",
	vitality: "/images/ui/attributes/vitality.png",
	intellect: "/images/ui/attributes/intellect.png",
	gold: "/images/ui/attributes/gold.png",
};

export function attributeIcon(label: string) {
	return attributeIcons[slug(label)];
}

const statIcons = new Set([
	"power",
	"attack-speed",
	"basic-armor",
	"ability-armor",
	"max-health",
	"max-mana",
	"health-regen",
	"mana-regen",
	"ability-damage",
	"movement-speed",
	"cooldown",
	"gold",
]);

/** Hero stat labels that are worded differently from the card stats. */
const statAliases: Record<string, string> = {
	health: "max-health",
	mana: "max-mana",
	"basic-attack": "power",
	"basic-attack-damage": "power",
	"ability-attack": "ability-damage",
	"attack-per-second": "attack-speed",
	durability: "basic-armor",
	mobility: "movement-speed",
};

/** White glyph for a stat, for use with <Glyph>. */
export function statIcon(label: string) {
	const key = statAliases[slug(label)] ?? slug(label);
	return statIcons.has(key) ? `/images/ui/stats/${key}.png` : undefined;
}

const traits = new Set([
	"assassin",
	"attacker",
	"burst",
	"controller",
	"durable",
	"elusive",
	"ganker",
	"guardian",
	"initiator",
	"marauder",
	"sieger",
	"wild",
	"zoner",
]);

/** White glyph for a hero trait such as "Ganker", for use with <Glyph>. */
export function traitIcon(trait: string) {
	return traits.has(slug(trait)) ? `/images/ui/traits/${slug(trait)}.png` : undefined;
}

/** White glyph for "Passive" or "Active"; toggles use the active glyph. */
export function activationIcon(activation: string) {
	return slug(activation) === "passive" ? "/images/ui/activation/passive.png" : "/images/ui/activation/active.png";
}

export function affinityIcon(affinity: string) {
	return `/images/ui/affinity/${slug(affinity)}.png`;
}

/** White glyph for a hero class ("Fighter" or "Ranger"), for use with <Glyph>. */
export function classIcon(heroClass: string) {
	return ["fighter", "ranger"].includes(slug(heroClass)) ? `/images/ui/classes/${slug(heroClass)}.png` : undefined;
}
