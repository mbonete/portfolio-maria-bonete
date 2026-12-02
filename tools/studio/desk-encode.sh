#!/bin/zsh
# The blog desk's renders as the page serves them. AVIF copies of public/blog/desk/*.webp at quality 70,
# served in a <picture> with the WebP as the fallback: about 40% of the bytes, and the shadows and the
# leaves (mostly soft alpha) drop from 55-75 KB to about 3 KB each. And the desk's preview: the oak alone,
# 360 px wide, AVIF at quality 40 (about 2 KB), inlined in the page as the desk's ground until the renders
# have loaded (blog/page.tsx, blog.css); at 240 px the boards' seams blur away. Writes
# src/app/blog/desk-preview.ts. Rerun after encoding blog_desk.py's renders to WebP.
#
# The leaves' shadow is black at up to 47% opacity, so it needs every alpha level an 8-bit image has
# (about 120 over that range): with 16 (cwebp's -alpha_q 70) its soft edges showed as rings across the
# reports. Given blog_desk.py's 16-bit leaves.png as LEAVES, it's encoded here with all of them, 720 px
# wide: the page draws it about 4 times larger, and a shadow this soft looks the same as at 1440.
set -e
D=${0:A:h}; P=$D/../../public/blog/desk; OUT=$D/../../src/app/blog/desk-preview.ts
T=$(mktemp -d); trap 'rm -rf $T' EXIT
if [[ -n $LEAVES ]]; then
  magick $LEAVES -resize 720x -depth 8 PNG32:$T/l.png
  cwebp -quiet -q 92 -alpha_q 100 -m 6 $T/l.png -o $P/leaves.webp
fi
for f in $P/*.webp; do magick $f -quality 70 ${f:r}.avif; done
ls -l $P/*.avif | awk '{ s += $5 } END { print NR " AVIF files, " int(s / 1024) " KB" }'

magick $P/desk.webp -resize 360x -quality 40 $T/p.avif
read w h <<< "$(magick identify -format "%w %h" $T/p.avif)"
b64=$(base64 < $T/p.avif | tr -d '\n')
cat > $OUT <<TS
// Written by tools/studio/desk-encode.sh: the desk's oak, ${w} x ${h} px (AVIF), its ground on arrival
// until the renders have loaded (blog/page.tsx, blog.css).
export const DESK_PREVIEW = \`url("data:image/avif;base64,$b64")\`;
TS
echo "$OUT: $(wc -c < $OUT) bytes"
