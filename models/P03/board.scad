// P03 rubbing board, mm. Ribs are blended into the base.
$fn = 32;
eps = 0.05;
module rib(x) {
    hull() for (y=[12.5,77.5])
        translate([x,y,12.5]) sphere(r=2.5);
}
difference() {
    union() {
        cube([280,90,12]);
        for (x=[30:15:255]) rib(x);
    }
    for (x=[12.5,267.5]) {
        translate([x,45,-eps]) cylinder(h=15+2*eps,d=5.5);
        translate([x,45,12-2.25])
            cylinder(h=2.25+eps,d1=5.5,d2=10+2*eps);
    }
}
