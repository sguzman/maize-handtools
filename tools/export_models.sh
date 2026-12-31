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
