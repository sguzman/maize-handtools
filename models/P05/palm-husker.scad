// P05 R0. Millimetres. Field use only. Strap and hardware are purchased parts.
// Select body, tongue, tongue_profile or assembly.
part = "assembly";
steel = 3.175;
body_l = 80;
body_w = 42;
body_h = 12;
eps = 0.05;
$fn = 32;

module slot2d() {
    hull() for (x=[18,36]) translate([x,0]) circle(d=4);
}
module body() {
    difference() {
        translate([0,-body_w/2,steel])
            linear_extrude(body_h)
                offset(r=3) offset(delta=-3) square([body_l,body_w]);
        for (y=[-14.5,14.5])
            translate([0,y,steel-eps]) linear_extrude(body_h+2*eps) slot2d();
        for (x=[56,70]) {
            translate([x,0,steel-eps]) cylinder(h=body_h+2*eps,d=4.5);
            translate([x,0,steel+body_h-3.5])
                cylinder(h=3.5+eps,d=9.5);
        }
    }
}
module tongue_profile() {
    difference() {
        union() {
            translate([48,-8]) square([40,16]);
            hull() {
                translate([88-eps,-8]) square([eps,16]);
                translate([105,0]) circle(r=3);
            }
        }
        for (x=[56,70]) translate([x,0]) circle(d=4.5);
    }
}
module tongue() { linear_extrude(steel) tongue_profile(); }

if (part=="body") body();
else if (part=="tongue") tongue();
else if (part=="tongue_profile") tongue_profile();
else if (part=="assembly") {
    color("darkslategray") body();
    color("silver") tongue();
} else assert(false,"Unknown part");
