#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
openscad --hardwarnings --export-format binstl -D 'part="block"' -o models/P01/block.stl models/P01/grip.scad
openscad --hardwarnings --export-format binstl -D 'part="handle"' -o models/P01/handle.stl models/P01/grip.scad
openscad --hardwarnings --export-format binstl -o models/P02/opener.stl models/P02/opener.scad
openscad --hardwarnings --export-format binstl -o models/P03/board.stl models/P03/board.scad
openscad --hardwarnings --export-format binstl -D 'part="tube"' -o models/P04/tube.stl models/P04/sheller.scad
openscad --hardwarnings --export-format binstl -D 'part="tooth"' -o models/P04/tooth.stl models/P04/sheller.scad
openscad --hardwarnings --export-format binstl -D 'part="body"' -o models/P05/body.stl models/P05/palm-husker.scad
openscad --hardwarnings --export-format binstl -D 'part="tongue"' -o models/P05/tongue.stl models/P05/palm-husker.scad
openscad --hardwarnings -D 'part="tongue_profile"' -o models/P05/tongue-profile.dxf models/P05/palm-husker.scad
openscad --hardwarnings --export-format binstl -D 'part="plate"' -o models/P06/lever.stl models/P06/ear-grip-pliers.scad
openscad --hardwarnings -D 'part="profile"' -o models/P06/lever-profile.dxf models/P06/ear-grip-pliers.scad
python3 tools/check_meshes.py
python3 tools/check_field_profiles.py
for part in upper lower; do
    openscad --hardwarnings --export-format binstl -D "part=\"$part\"" -o "models/P07/$part.stl" models/P07/crate-grip.scad
done
for part in base long short; do
    openscad --hardwarnings --export-format binstl -D "part=\"$part\"" -o "models/P08/$part.stl" models/P08/sorting-tray.scad
done
for part in post long short runner wedge batten edge rearstrap sidestrap; do
    openscad --hardwarnings --export-format binstl -D "part=\"$part\"" -o "models/P09/$part.stl" models/P09/drying-rack.scad
done
python3 tools/check_meshes.py
openscad --hardwarnings --export-format binstl -D 'part="ring"' -o models/P10/ring.stl models/P10/screen-frame.scad
for part in leg long short slat; do
    openscad --hardwarnings --export-format binstl -D "part=\"$part\"" -o "models/P11/$part.stl" models/P11/storage-riser.scad
done
openscad --hardwarnings --export-format binstl -o models/P12/board.stl models/P12/cold-dosing-board.scad
python3 tools/check_meshes.py
for spec in 'P13 drain-station top leg foot gusset' 'P14 mill-mount board plate' 'P16 portion-form frame base' 'P17 clean-rack long short peg foot'; do
    set -- $spec
    dir=$1
    file=$2
    shift 2
    for part do
        openscad --hardwarnings --export-format binstl -D "part=\"$part\"" -o "models/$dir/$part.stl" "models/$dir/$file.scad"
    done
done
openscad --hardwarnings --export-format binstl -o models/P15/cup.stl models/P15/water-cup.scad
python3 tools/check_meshes.py

for part in tube tooth; do
    openscad --hardwarnings --export-format binstl -D "part=\"$part\"" -o "models/P04R1/$part.stl" models/P04R1/sheller.scad
done
python3 tools/check_meshes.py
