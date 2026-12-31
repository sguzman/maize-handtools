#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
openscad --hardwarnings --export-format binstl -D 'part="block"' -o models/P01/block.stl models/P01/grip.scad
openscad --hardwarnings --export-format binstl -D 'part="handle"' -o models/P01/handle.stl models/P01/grip.scad
openscad --hardwarnings --export-format binstl -o models/P02/opener.stl models/P02/opener.scad
openscad --hardwarnings --export-format binstl -o models/P03/board.stl models/P03/board.scad
openscad --hardwarnings --export-format binstl -D 'part="tube"' -o models/P04/tube.stl models/P04/sheller.scad
openscad --hardwarnings --export-format binstl -D 'part="tooth"' -o models/P04/tooth.stl models/P04/sheller.scad
python3 tools/check_meshes.py
