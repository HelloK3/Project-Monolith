"""
Builds the home page's battlefield map and its highlight masks from the
in-game minimap (UI/MiniMap/Monolith_Minimap.png in the PC export).

The minimap draws every lane in the same flat grey, the jungle floor in a
darker blue-grey and the river in blue. Picking those colours out gives exact
masks, so the lane highlights line up with the map pixel for pixel instead of
being traced by hand.

    python3 -m pip install pillow numpy
    python3 scripts/home-map-masks.py "<export>/images/UI/MiniMap/Monolith_Minimap.png"

Writes public/images/home/map.webp and public/images/home/map-<area>.png.
The masks are white with an alpha channel, for use as CSS mask images.
"""

import sys
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image

root = Path(__file__).resolve().parent.parent
out_dir = root / "public/images/home"
out_dir.mkdir(parents=True, exist_ok=True)

source = Image.open(sys.argv[1]).convert("RGBA")
size = source.width
pixels = np.array(source).astype(int)
r, g, b, alpha = (pixels[..., i] for i in range(4))
opaque = alpha > 150

lanes = opaque & (g >= 44) & (g <= 60) & (abs(r - g) <= 8) & (b >= g - 2) & (b - g <= 6)
river = opaque & (b - g >= 10) & (b >= 50)
jungle = opaque & (g >= 28) & (g <= 40) & (b <= 42)


def grow(mask, steps):
    """Binary dilation by `steps` pixels (square neighbourhood)."""
    out = mask.copy()
    for _ in range(steps):
        out = (
            out
            | np.roll(out, 1, 0) | np.roll(out, -1, 0)
            | np.roll(out, 1, 1) | np.roll(out, -1, 1)
        )
    return out


def shrink(mask, steps):
    return ~grow(~mask, steps)


def tidy(mask, steps=2):
    """Removes thin outlines and specks (a morphological opening)."""
    return grow(shrink(mask, steps), steps)


# The bases sit at the top and bottom of the map; cut them off so the three
# lanes become separate shapes.
base_top, base_bottom = int(size * 0.24), int(size * 0.76)
lanes[:base_top] = False
lanes[base_bottom:] = False
jungle[: base_top - 20] = False
jungle[base_bottom + 20 :] = False
lanes = tidy(lanes)
jungle = tidy(jungle, 3)

# The river crosses every lane and splits it in two. Grow the lanes enough to
# bridge it, then keep the river pixels that fall inside the grown lane.
bridged = grow(lanes, 8)


def components(mask):
    """Connected regions of a mask (4-neighbour flood fill), largest first."""
    seen = np.zeros_like(mask, dtype=bool)
    found = []
    for y, x in zip(*np.nonzero(mask)):
        if seen[y, x]:
            continue
        region = np.zeros_like(mask, dtype=bool)
        queue = deque([(y, x)])
        seen[y, x] = True
        while queue:
            cy, cx = queue.popleft()
            region[cy, cx] = True
            for ny, nx in ((cy + 1, cx), (cy - 1, cx), (cy, cx + 1), (cy, cx - 1)):
                if 0 <= ny < size and 0 <= nx < size and mask[ny, nx] and not seen[ny, nx]:
                    seen[ny, nx] = True
                    queue.append((ny, nx))
        found.append(region)
    return sorted(found, key=lambda region: -region.sum())


# Sort each lane piece into a lane by where it sits across the map. The mid
# lane crosses the river at an angle, so it can arrive as two pieces.
lane_areas = {name: np.zeros_like(lanes) for name in ("left", "mid", "right")}
for region in components(bridged):
    if region.sum() < 1000:
        continue  # specks
    x = np.nonzero(region)[1].mean() / size
    name = "left" if x < 0.4 else "right" if x > 0.6 else "mid"
    lane_areas[name] |= region & (lanes | river)

areas = {**lane_areas, "jungle": jungle | river}

for name, mask in areas.items():
    image = np.zeros((size, size, 4), np.uint8)
    image[..., :3] = 255
    image[..., 3] = mask * 255
    Image.fromarray(image).save(out_dir / f"map-{name}.png", optimize=True)
    print(f"map-{name}.png: {mask.sum()} px")

source.save(out_dir / "map.webp", quality=90)
print("map.webp")
