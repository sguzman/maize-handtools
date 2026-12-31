// P12 R0. Cold-side holder only. Never place on a burner.
part="board";
eps=0.05;
$fn=80;
if(part=="board") difference() {
    linear_extrude(12) offset(r=6) translate([6,6]) square([288,208]);
    translate([65,110,8]) cylinder(d=75,h=4+eps);
    translate([205,110,8]) cylinder(d=95,h=4+eps);
} else assert(false,"Unknown part");
