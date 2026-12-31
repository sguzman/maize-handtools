// P08 R0. Millimetres. Rail insert bores are provisional, confirm insert data.
part = "assembly"; // base, long, short, assembly
eps=0.05;
$fn=48;
module base() {
    difference() {
        linear_extrude(10) offset(r=8) translate([8,8]) square([484,334]);
        for (x=[40,180,320,460], y=[10,340]) hole(x,y);
        for (x=[10,490], y=[80,270]) hole(x,y);
    }
}
module hole(x,y) {
    translate([x,y,-eps]) cylinder(d=5.5,h=10+2*eps);
    translate([x,y,-eps]) cylinder(d1=10,d2=5.5,h=2.25);
}
// Local rail origin is at its underside. Insert bores do not open into the tray.
module rail(len,holes) {
    difference() {
        cube([len,20,30]);
        for (x=holes) translate([x,10,-eps]) cylinder(d=7.2,h=13.5+eps);
    }
}
module long_rail() { rail(500,[40,180,320,460]); }
module short_rail() { rail(310,[60,250]); }
if (part=="base") base();
else if (part=="long") long_rail();
else if (part=="short") short_rail();
else if (part=="assembly") {
    color("gainsboro") base();
    color("lightsteelblue") {
        for (y=[0,330]) translate([0,y,10]) long_rail();
        for (x=[20,500]) translate([x,20,10]) rotate([0,0,90]) short_rail();
    }
} else assert(false,"Unknown part");
