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
from PIL import Image, ImageDraw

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
# Tower centres are a neutral grey in the jungle's range; the jungle floor is always a little blue.
jungle = opaque & (g >= 28) & (g <= 40) & (b <= 42) & ~((r == g) & (g == b))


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


def hull(points):
    """Convex hull of (x, y) points (monotone chain), as a polygon."""
    points = sorted(set(map(tuple, points)))

    def cross(o, a, b):
        return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])

    lower, upper = [], []
    for point in points:
        while len(lower) >= 2 and cross(lower[-2], lower[-1], point) <= 0:
            lower.pop()
        lower.append(point)
    for point in reversed(points):
        while len(upper) >= 2 and cross(upper[-2], upper[-1], point) <= 0:
            upper.pop()
        upper.append(point)
    return lower[:-1] + upper[:-1]


# The bases at the top and bottom are drawn in the same grey as the lanes, so
# they have to be cut away by shape. Their round lobes are the only parts wide
# enough to survive a large opening; the hull around each base's lobes follows
# its angled sides, so the side lanes run right up to the base instead of
# stopping at a straight line across the map.
lobes = tidy(lanes, 22)
bases = np.zeros_like(lanes)
for top, bottom in ((0, int(size * 0.30)), (int(size * 0.70), size)):
    band = np.zeros_like(lobes)
    band[top:bottom] = lobes[top:bottom]
    ys, xs = np.nonzero(band)
    outline = Image.new("L", (size, size), 0)
    ImageDraw.Draw(outline).polygon(hull(np.stack([xs, ys], 1)), fill=255)
    bases |= np.array(outline) > 0
bases = grow(bases, 8)  # take in the base's outer rim too

lanes &= ~bases
lanes[: int(size * 0.15)] = False  # the top and bottom tips of the bases
lanes[int(size * 0.85) :] = False
base_top, base_bottom = int(size * 0.24), int(size * 0.76)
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

# Where a lane meets a base, a thin dark line splits off a scrap of the base:
# the flared gate in front of the mid lane and slivers of rim beside the side
# lanes. Drop small pieces that touch a base; keep the rest (tower centres are
# small pieces too, but sit out in the lanes).
near_bases = grow(bases, 20)
for name, mask in lane_areas.items():
    kept = np.zeros_like(mask)
    for piece in components(mask):
        if piece.sum() < 1500 and (piece & near_bases).any():
            continue
        kept |= piece
    lane_areas[name] = kept

# The jungle is everything inside the ring of lanes and bases. The same dark
# floor colour also runs round the outside of the map and fills the tower
# centres, so flood in from the edge of the image, stopping at the lanes and
# bases, and drop whatever the flood reaches.
all_lanes = lane_areas["left"] | lane_areas["mid"] | lane_areas["right"]
# A closing (grow, then shrink back) bridges the breaks where the river crosses the lanes.
walls = shrink(grow(all_lanes | bases, 12), 9)
outside = np.zeros_like(walls)
queue = deque((y, x) for y in (0, size - 1) for x in range(size) if not walls[y, x])
for y, x in queue:
    outside[y, x] = True
while queue:
    y, x = queue.popleft()
    for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
        if 0 <= ny < size and 0 <= nx < size and not walls[ny, nx] and not outside[ny, nx]:
            outside[ny, nx] = True
            queue.append((ny, nx))

inner_jungle = (jungle | river) & ~outside & ~walls
# Tower centres are small pieces sitting right against a lane.
near_lanes = grow(all_lanes, 4)
for piece in components(inner_jungle):
    if piece.sum() < 400 and (piece & near_lanes).any():
        inner_jungle &= ~piece

areas = {**lane_areas, "jungle": inner_jungle}

for name, mask in areas.items():
    image = np.zeros((size, size, 4), np.uint8)
    image[..., :3] = 255
    image[..., 3] = mask * 255
    Image.fromarray(image).save(out_dir / f"map-{name}.png", optimize=True)
    print(f"map-{name}.png: {mask.sum()} px")

source.save(out_dir / "map.webp", quality=90)
print("map.webp")
