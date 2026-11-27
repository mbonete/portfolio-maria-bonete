#!/bin/zsh
# The hero's preview: the studio at rest (the room with the things standing in it, as the page stacks
# them), 48 px wide, blurred in an SVG and inlined in the page, where it holds the studio's place until
# the render has loaded (studio-reveal.ts). Reads public/studio/*-2400.webp and the boxes in
# studio-layers.ts; writes src/app/_components/studio-preview.ts. Rerun after encode-layers.sh.
set -e
D=${0:A:h}; P=$D/../../public/studio; TS=$D/../../src/app/_components/studio-layers.ts
OUT=$D/../../src/app/_components/studio-preview.ts
T=$(mktemp -d); trap 'rm -rf $T' EXIT
W=48

# each cut-out at its place in the frame, over the room
args=($P/studio-2400.webp)
for n in monstera capybara conga maracas; do
  read x y <<< "$(python3 -c "import re,sys; m=re.search(r'$n: \{ x: (\d+), y: (\d+)', open('$TS').read()); print(m[1], m[2])")"
  args+=( \( $P/$n-2400.webp -repage +$x+$y \) )
done
magick $args -background none -layers flatten -resize ${W}x $T/p.png
cwebp -quiet -q 60 -alpha_q 60 $T/p.png -o $T/p.webp
read w h <<< "$(magick identify -format "%w %h" $T/p.png)"
b64=$(base64 < $T/p.webp | tr -d '\n')

# The blur is in the preview's own px (one is about 23 CSS px at 1100 px wide).
svg="<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 $w $h' preserveAspectRatio='none'><filter id='b' filterUnits='userSpaceOnUse' x='-2' y='-2' width='$(( w + 4 ))' height='$(( h + 4 ))' color-interpolation-filters='sRGB'><feGaussianBlur stdDeviation='0.8'/></filter><image width='$w' height='$h' preserveAspectRatio='none' filter='url(%23b)' href='data:image/webp;base64,$b64'/></svg>"
svg=${svg//</%3C}; svg=${svg//>/%3E}

cat > $OUT <<EOF
// Written by tools/studio/preview.sh: the studio at rest, ${w} x ${h} px and blurred, shown in its place
// until the render has loaded (studio-reveal.ts, site.css).
export const STUDIO_PREVIEW = \`url("data:image/svg+xml,$svg")\`;
EOF
echo "$OUT: $(wc -c < $OUT) bytes"
