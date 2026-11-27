#!/bin/zsh
# AVIF copies of what the studio needs before it can appear: the room and the things standing in it
# (StudioScene serves them in a <picture>, WebP as the fallback). At quality 70 they are about 40% of the
# WebP's bytes with no difference visible at 2x zoom, so a phone on a slow connection gets the studio
# about twice as fast. Made from encode-layers.sh's WebP; rerun after it.
set -e
P=${0:A:h}/../../public/studio
for n in studio capybara conga maracas monstera; do
  for w in 1200 1800 2400; do
    magick $P/$n-$w.webp -quality 70 $P/$n-$w.avif
  done
done
ls -l $P/*.avif | awk '{ s += $5 } END { print NR " files, " int(s / 1024) " KB" }'
