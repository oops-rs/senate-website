#!/bin/sh
# Regenerate the site's icons from Senate.app's own icon.
#
# Composes the Icon Composer layers in the Senate repo
# (apps/macos/Senate/AppIcon.icon: the chamber layer over icon.json's
# linear-gradient fill, light and dark appearances) into public/:
#   favicon.ico (16/32/48), favicon-16x16.png, favicon-32x32.png,
#   apple-touch-icon.png (opaque, iOS masks it), senate-icon-{64,192,512}.png
#   and senate-icon-dark-{64,192,512}.png (rounded, transparent corners).
#
# Usage: scripts/make-icons.sh [path/to/senate]   (needs ImageMagick 7: `magick`)
set -eu
SENATE=${1:-../senate}
A="$SENATE/apps/macos/Senate/AppIcon.icon/Assets"
P="$(cd "$(dirname "$0")/.." && pwd)/public"
W=$(mktemp -d)
trap 'rm -rf "$W"' EXIT
[ -f "$A/chamber-light.png" ] || { echo "no AppIcon.icon layers under $A" >&2; exit 1; }

# icon.json fills: gradient from the top to 70% of the height
magick -size 1024x717 gradient:'#fcfbf7'-'#eae6dc' -size 1024x307 xc:'#eae6dc' -append +repage "$W/bg-light.png"
magick -size 1024x717 gradient:'#1e2a4a'-'#0b1124' -size 1024x307 xc:'#0b1124' -append +repage "$W/bg-dark.png"
magick -size 1024x1024 xc:none -fill white -draw "roundrectangle 0,0 1023,1023 230,230" "$W/mask.png"
for v in light dark; do
  magick "$W/bg-$v.png" "$A/chamber-$v.png" -compose over -composite "$W/full-$v.png"
  magick "$W/full-$v.png" "$W/mask.png" -alpha off -compose copy-opacity -composite "$W/masked-$v.png"
done
for s in 512 192 64; do
  magick "$W/masked-light.png" -filter Lanczos -resize ${s}x${s} -strip -depth 8 "$P/senate-icon-$s.png"
  magick "$W/masked-dark.png" -filter Lanczos -resize ${s}x${s} -strip -depth 8 "$P/senate-icon-dark-$s.png"
done
magick "$W/full-light.png" -filter Lanczos -resize 180x180 -strip -depth 8 "$P/apple-touch-icon.png"
magick "$W/masked-light.png" -filter Lanczos -resize 32x32 -strip -depth 8 "$P/favicon-32x32.png"
magick "$W/masked-light.png" -filter Lanczos -resize 16x16 -strip -depth 8 "$P/favicon-16x16.png"
magick "$W/masked-light.png" -filter Lanczos -define icon:auto-resize=48,32,16 "$P/favicon.ico"
echo "icons written to $P"
