"""
Copies the game's own UI art into public/images/ui so the site can use the
same card frames and icons as Paragon.

    python3 scripts/import-ui-art.py <path to monolith-export> <path to trait icon sheet>

Needs Pillow and numpy. The trait icon sheet is the "Hero Trait Icons" board
from the Paragon iconography reference (a single JPG of 13 white icons); the
game files don't include those icons on their own.

Outputs:
  frames/<rarity>.png     card borders, cropped to the drawn frame
  attributes/<name>.png   the orange, green and purple card cost diamonds, and gold
  affinity/<slug>.png     white affinity glyphs
  stats/<name>.png        white stat glyphs
  activation/<name>.png   passive / active glyphs
  classes/<name>.png      white hero class glyphs
  traits/<name>.png       white hero trait glyphs
"""

import os
import sys

import numpy as np
from PIL import Image

if len(sys.argv) != 3:
    sys.exit(__doc__)

export_dir, trait_sheet = sys.argv[1], sys.argv[2]
ui = os.path.join(export_dir, "images", "UI")
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "images", "ui")


def save(image, *parts):
    path = os.path.join(out, *parts)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    image.save(path, optimize=True)
    print("wrote", os.path.relpath(path, os.path.join(out, "..", "..", "..")))


def crop_to_alpha(image, pad=0):
    left, top, right, bottom = image.getchannel("A").getbbox()
    return image.crop((max(left - pad, 0), max(top - pad, 0), right + pad, bottom + pad))


# Card frames. The game has four frame styles and four metal finishes; one
# per rarity, getting more ornate (and moving from bronze to platinum) as the
# rarity goes up.
frames = {
    "common": "T_CardBorder_style1_v1.png",
    "uncommon": "T_CardBorder_style2_v2.png",
    "rare": "T_CardBorder_style3_v3.png",
    "epic": "T_CardBorder_style4_v4.png",
}
for rarity, name in frames.items():
    image = Image.open(os.path.join(ui, "Cards", "Textures", "CardParts", name)).convert("RGBA")
    save(crop_to_alpha(image), "frames", f"{rarity}.png")

# Card cost diamonds: orange Dexterity, green Vitality, purple Intellect.
attributes = {
    "dexterity": "T_Cardshop_Attribute_DexIcon_t.png",
    "vitality": "T_Cardshop_Attribute_VitIcon_t.png",
    "intellect": "T_Cardshop_Attribute_IntIcon_t.png",
}
for name, file in attributes.items():
    image = Image.open(os.path.join(ui, "CardShop", "Textures", "Attributes", file)).convert("RGBA")
    save(crop_to_alpha(image, pad=4), "attributes", f"{name}.png")

gold = Image.open(os.path.join(ui, "CardShop", "Textures", "T_Cardshop_GoldIcon_Alpha.png")).convert("RGBA")
save(crop_to_alpha(gold, pad=2), "attributes", "gold.png")

for slug in ["chaos", "death", "growth", "knowledge", "order"]:
    image = Image.open(os.path.join(ui, "Icons", "Affinity", f"T_UI_Affinity_{slug.title()}_128x.png")).convert("RGBA")
    save(crop_to_alpha(image), "affinity", f"{slug}.png")

# Stat glyphs, named after the stat labels used in the card and hero data.
stats = {
    "power": "icon_Physical_Rating_128x.png",
    "attack-speed": "icon_Attack_Speed_128x.png",
    "basic-armor": "icon_Physical_Armour_128x.png",
    "ability-armor": "icon_Energy_Armour_128x.png",
    "max-health": "icon_Max_Health_128x.png",
    "max-mana": "icon_Max_Mana_128x.png",
    "health-regen": "icon_Health_Regen_128x.png",
    "mana-regen": "icon_Mana_Regen_128x.png",
    "ability-damage": "icon_Energy_Rating_128x.png",
    "movement-speed": "icon_Movement_Speed_128x.png",
    "cooldown": "icon_Cooldown_Reduction_128x.png",
    "gold": "icon_Coin_128.png",
}
for name, file in stats.items():
    image = Image.open(os.path.join(ui, "Icons", "Stats", file)).convert("RGBA")
    save(crop_to_alpha(image), "stats", f"{name}.png")

# Hero classes. v45 heroes are Fighters or Rangers; the game's Brawler glyph
# stands for Fighter.
classes = {"fighter": "Role_ico_Brawler.png", "ranger": "Role_ico_Ranger.png"}
for name, file in classes.items():
    image = Image.open(os.path.join(ui, "Icons", "Roles", file)).convert("RGBA")
    save(crop_to_alpha(image), "classes", f"{name}.png")

for name in ["Passive", "Active"]:
    image = Image.open(
        os.path.join(ui, "Icons", "Stats", "ProfileOverview_Stats_Icons", f"icon_{name}Ability_128x.png")
    ).convert("RGBA")
    save(crop_to_alpha(image), "activation", f"{name.lower()}.png")

# Hero traits: cut each white glyph out of the reference board. The board is
# dark grey with white icons and brown labels, so brightness alone separates
# the icons; each row is split into icons wherever a column has no white.
sheet = Image.open(trait_sheet).convert("L")
scale = sheet.width / 2000
pixels = np.asarray(sheet)
rows = [
    (980, 1220, ["assassin", "initiator", "guardian", "ganker", "durable", "marauder"]),
    (1480, 1720, ["controller", "sieger", "elusive", "burst", "attacker", "wild"]),
    (1960, 2200, ["zoner"]),
]
for top, bottom, names in rows:
    top, bottom = int(top * scale), int(bottom * scale)
    band = pixels[top:bottom] > 200
    columns = band.any(axis=0)
    spans, start = [], None
    for x, filled in enumerate(columns):
        if filled and start is None:
            start = x
        elif not filled and start is not None:
            if x - start > 20:
                spans.append((start, x))
            start = None
    # Glyphs with a gap inside them (Ganker's broken ring) come out as several
    # spans; merge spans that sit closer together than the gap between icons.
    merged = []
    for span in spans:
        if merged and span[0] - merged[-1][1] < 40 * scale:
            merged[-1] = (merged[-1][0], span[1])
        else:
            merged.append(span)
    if len(merged) != len(names):
        sys.exit(f"expected {len(names)} trait icons in a row, found {len(merged)}")
    for (left, right), name in zip(merged, names):
        crop = pixels[top:bottom, left:right]
        ys = np.where((crop > 200).any(axis=1))[0]
        crop = crop[ys[0] : ys[-1] + 1]
        # White glyph on dark ground: brightness becomes the alpha channel.
        alpha = np.clip((crop.astype(int) - 40) * 255 // 175, 0, 255).astype(np.uint8)
        glyph = Image.new("RGBA", (crop.shape[1], crop.shape[0]), (255, 255, 255, 0))
        glyph.putalpha(Image.fromarray(alpha))
        glyph.thumbnail((128, 128), Image.LANCZOS)
        save(glyph, "traits", f"{name}.png")
