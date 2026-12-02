/**
 * The rules of a Paragon v45 deck, as plain functions with no React in them,
 * so the deck builder's logic can be read and tested on its own.
 *
 * From the game's own help text:
 * - A deck has two affinities and up to 12 cards from those affinities. It
 *   needs at least three cards to be used in a match.
 * - In a match you buy points in three attributes (Agility, Vitality,
 *   Intellect) with gold, up to 25 in each.
 * - Equipping a card assigns the attribute points its cost asks for; there
 *   are three card slots. Unequipping a card gives the points back.
 * - Some cards cost gold instead of points, and that gold isn't refunded.
 */
import type { AffinitySlug, Card } from "@/data/card-types";
import { affinities } from "@/data/card-types";

export const maxDeckSize = 12;
export const minDeckSize = 3;
export const cardSlots = 3;
export const maxAttributePoints = 25;

export const attributeNames = ["Agility", "Vitality", "Intellect"] as const;
export type AttributeName = (typeof attributeNames)[number];
export type AttributePoints = Record<AttributeName, number>;

export const noPoints: AttributePoints = { Agility: 0, Vitality: 0, Intellect: 0 };

/** What each attribute raises, in the game's words. */
export const attributeInfo: Record<AttributeName, { color: string; raises: string }> = {
	Agility: { color: "#e8954a", raises: "Attack speed & basic armor" },
	Vitality: { color: "#5fd07a", raises: "Health & health regen" },
	Intellect: { color: "#b07af0", raises: "Mana & mana regen" },
};

export type Deck = {
	name: string;
	/** Up to two affinities. Cards outside them can't be added. */
	affinities: AffinitySlug[];
	/** Card slugs, one copy of each. */
	cards: string[];
	/** Optional hero the deck is built for. */
	hero?: string;
};

export const emptyDeck: Deck = { name: "", affinities: [], cards: [] };

/** A card's attribute point costs, with zeros for attributes it doesn't need. */
export function pointCost(card: Card): AttributePoints {
	const cost = { ...noPoints };
	for (const { label, amount } of card.costs) {
		if (label in cost) cost[label as AttributeName] = amount;
	}
	return cost;
}

export function goldCost(card: Card) {
	return card.costs.find((cost) => cost.label === "Gold")?.amount ?? 0;
}

/** Total attribute points a card needs, which sets when in a match it comes online. */
export function totalPoints(card: Card) {
	const cost = pointCost(card);
	return cost.Agility + cost.Vitality + cost.Intellect;
}

/** Early, mid or late game, by total attribute cost. Gold-only cards count as early. */
export function stage(card: Card): "Early" | "Mid" | "Late" {
	const points = totalPoints(card);
	if (points <= 4) return "Early";
	if (points <= 9) return "Mid";
	return "Late";
}

export const stages = ["Early", "Mid", "Late"] as const;

/** Why a card can't be added to the deck, or null if it can. */
export function cannotAdd(deck: Deck, card: Card): string | null {
	if (deck.cards.includes(card.slug)) return "Already in the deck";
	if (deck.affinities.length < 2) return "Choose two affinities first";
	if (!deck.affinities.includes(card.affinity)) return "Outside this deck's affinities";
	if (deck.cards.length >= maxDeckSize) return `A deck holds ${maxDeckSize} cards`;
	return null;
}

/**
 * Turns an affinity on or off. A deck has at most two; picking a third
 * replaces the older one. Cards from an affinity that's turned off leave the deck.
 */
export function toggleAffinity(deck: Deck, affinity: AffinitySlug, cardsBySlug: Map<string, Card>): Deck {
	const chosen = deck.affinities.includes(affinity)
		? deck.affinities.filter((slug) => slug !== affinity)
		: [...deck.affinities, affinity].slice(-2);
	return {
		...deck,
		affinities: chosen,
		cards: deck.cards.filter((slug) => {
			const card = cardsBySlug.get(slug);
			return card !== undefined && chosen.includes(card.affinity);
		}),
	};
}

/** Problems that stop the deck being used in a match, for display. */
export function deckProblems(deck: Deck): string[] {
	const problems: string[] = [];
	if (deck.affinities.length < 2) problems.push("Choose two affinities.");
	if (deck.cards.length < minDeckSize) {
		problems.push(`Add at least ${minDeckSize - deck.cards.length} more card${minDeckSize - deck.cards.length === 1 ? "" : "s"}.`);
	}
	return problems;
}

/** Attribute points still free once equipped cards have taken theirs. */
export function freePoints(purchased: AttributePoints, equipped: Card[]): AttributePoints {
	const free = { ...purchased };
	for (const card of equipped) {
		const cost = pointCost(card);
		for (const name of attributeNames) free[name] -= cost[name];
	}
	return free;
}

/** Whether the free points cover a card's costs, and a slot is open. */
export function canEquip(card: Card, free: AttributePoints, equippedCount: number) {
	if (equippedCount >= cardSlots) return false;
	const cost = pointCost(card);
	return attributeNames.every((name) => cost[name] <= free[name]);
}

/** Adds up the stats of every equipped card, such as "+29 Power". */
export function totalStats(equipped: Card[]) {
	const totals = new Map<string, number>();
	for (const card of equipped) {
		for (const stat of card.stats) {
			const value = Number.parseFloat(stat.value);
			if (Number.isFinite(value)) totals.set(stat.label, (totals.get(stat.label) ?? 0) + value);
		}
	}
	return [...totals].map(([label, value]) => ({ label, value: Math.round(value * 10) / 10 }));
}

// ---------------------------------------------------------------------------
// Sharing: the deck lives in the URL, e.g.
// /deck?name=Burst+Kwang&hero=kwang&affinities=chaos,order&cards=red-zone,blitzrush
// so a deck can be bookmarked or sent as a link, and survives a refresh.

const affinitySlugs = new Set<string>(affinities.map((affinity) => affinity.slug));

export function deckFromParams(params: URLSearchParams, cardsBySlug: Map<string, Card>, heroSlugs: Set<string>): Deck {
	const chosen = (params.get("affinities") ?? "")
		.split(",")
		.filter((slug): slug is AffinitySlug => affinitySlugs.has(slug))
		.slice(0, 2);

	// Drop anything unknown, out of the deck's affinities, repeated or past 12,
	// so a hand-edited or outdated link still gives a valid deck.
	const cards = [...new Set((params.get("cards") ?? "").split(","))]
		.filter((slug) => {
			const card = cardsBySlug.get(slug);
			return card !== undefined && chosen.includes(card.affinity);
		})
		.slice(0, maxDeckSize);

	const hero = params.get("hero") ?? undefined;

	return {
		name: (params.get("name") ?? "").slice(0, 40),
		affinities: chosen,
		cards,
		hero: hero && heroSlugs.has(hero) ? hero : undefined,
	};
}

export function deckToQuery(deck: Deck) {
	const params = new URLSearchParams();
	if (deck.name) params.set("name", deck.name);
	if (deck.hero) params.set("hero", deck.hero);
	if (deck.affinities.length) params.set("affinities", deck.affinities.join(","));
	if (deck.cards.length) params.set("cards", deck.cards.join(","));
	// Keep the commas readable in the address bar.
	return params.toString().replaceAll("%2C", ",");
}
