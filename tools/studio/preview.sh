#!/bin/zsh
# The hero's preview: the studio at rest (the room with the things standing in it, as the page stacks
# them) as a small picture, 960 px wide and AVIF at quality 35 (about 16 KB), inlined in the page, where
# it holds the studio's place until the full render has loaded (public/scripts/arrival.js). It reads as the real
# studio, a little soft on a laptop's retina screen; the render then sharpens it in place. (640 px was
# smeared on a laptop; 1200 px gains little more for its bytes.) Reads
# public/studio/*-2400.webp and the boxes in studio-layers.ts; writes
# src/app/_components/studio-preview.ts. Rerun after encode-layers.sh.
set -e
D=${0:A:h}; P=$D/../../public/studio; TS=$D/../../src/app/_components/studio-layers.ts
OUT=$D/../../src/app/_components/studio-preview.ts
T=$(mktemp -d); trap 'rm -rf $T' EXIT
W=960; Q=35

# each cut-out at its place in the frame, over the room
args=($P/studio-2400.webp)
for n in monstera capybara conga maracas; do
  read x y <<< "$(python3 -c "import re,sys; m=re.search(r'$n: \{ x: (\d+), y: (\d+)', open('$TS').read()); print(m[1], m[2])")"
  args+=( \( $P/$n-2400.webp -repage +$x+$y \) )
done
magick $args -background none -layers flatten -resize ${W}x $T/p.png
magick $T/p.png -quality $Q $T/p.avif
read w h <<< "$(magick identify -format "%w %h" $T/p.png)"
b64=$(base64 < $T/p.avif | tr -d '\n')

cat > $OUT <<EOF
// Written by tools/studio/preview.sh: the studio at rest, ${w} x ${h} px (AVIF), shown in its place until
// the full render has loaded (public/scripts/arrival.js, site.css).
export const STUDIO_PREVIEW = \`url("data:image/avif;base64,$b64")\`;
EOF
echo "$OUT: $(wc -c < $OUT) bytes"
