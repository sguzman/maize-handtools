// P06 R0. Millimetres. Lever plate and reference assembly.
// Select profile, plate or assembly. Angle is a visual range, not a physical stop.
part = "assembly";
angle = 0;
thick = 4.7625; // 3/16 inch stock; measure before sizing spacers.
pivot_len = 2*thick + 1 + 0.2;
eps = 0.05;
$fn = 40;
assert(angle >= -5 && angle <= 12, "Preview angle outside proposed range");

module profile() {
    difference() {
        polygon(points=[[-130,-30],[-130,-17],[-40,-9],[-22,8],
            [-12,13],[8,14],[27,15],[44,43],[70,43],[70,25],
            [47,25],[31,3],[14,-11],[-12,-13],[-40,-21]]);
        circle(d=10.2);
        translate([57,32]) circle(d=6.5);
    }
}
module plate() { linear_extrude(thick) profile(); }
module washer(od,id,h) {
    difference() {
        cylinder(d=od,h=h);
        translate([0,0,-eps]) cylinder(d=id,h=h+2*eps);
    }
}
module nut(d,h,id) {
    difference() {
        cylinder(r=d/sqrt(3),h=h,$fn=6);
        translate([0,0,-eps]) cylinder(d=id,h=h+2*eps);
    }
}
// Display envelopes only. Rubber is shown compressed with a small display gap.
// Threads and grip wraps are omitted.
module jaw_pad() {
    color("dimgray")
        for (z=[-11.9,thick+0.1])
            translate([57,32,z+0.1]) washer(18,8.2,11.8);
    color("silver") {
        for (z=[-11.95,thick+0.05])
            translate([57,32,z]) washer(8,6.4,11.9);
        translate([57,32,-13.2]) washer(18,6.4,1.2);
        translate([57,32,thick+12]) washer(18,6.4,1.2);
        translate([57,32,thick+13.3]) nut(10,5.8,6.2);
        translate([57,32,-13.1]) cylinder(d=5.8,h=40);
        translate([57,32,-17.3]) cylinder(r=10/sqrt(3),h=4,$fn=6);
    }
}
module lever() {
    color("slategray") plate();
    jaw_pad();
}
module pivot() {
    color("silver") {
        translate([0,0,-0.1]) washer(9.9,8.3,pivot_len);
        translate([0,0,5.05]) washer(20,10.5,0.9);
        translate([0,0,-1.75]) washer(16,8.4,1.6);
        translate([0,0,2*thick+1+0.15]) washer(16,8.4,1.6);
        translate([0,0,2*thick+1+1.8]) nut(13,7.9,8.2);
        translate([0,0,-1.7]) cylinder(d=7.8,h=25);
        translate([0,0,-7.2]) cylinder(r=13/sqrt(3),h=5.4,$fn=6);
    }
}
if (part=="profile") profile();
else if (part=="plate") plate();
else if (part=="assembly") {
    rotate([0,0,angle]) lever();
    translate([0,0,thick+1])
        rotate([0,0,-angle]) mirror([0,1,0]) lever();
    pivot();
} else assert(false,"Unknown part");
