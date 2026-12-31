// P04 R1 small-bore alternative. Millimetres. Experimental, verify stock and fasteners.
// Select "assembly", "tube", "tooth" or "exploded" with -D 'part="tube"'.
part = "assembly";
outer = 38.1;             // Proposed 1.5 inch tube; verify local stock.
wall = 2.0;                 // Measure actual tube wall before machining.
length = 75;
corner_r = 3.5;             // Approximation of the purchased tube corners.
tooth_h = 4;
tooth_w = 20;               // Tangential width.
tooth_len = 24;             // Along the tube axis.
hole_spacing = 14;
clearance = 4.5;
head_d = 8;                 // Verify actual countersunk head diameter.
head_angle = 90;
screw_len = 16;             // Countersunk length includes the head.
$fn = 32;
eps = 0.05;
inside = outer - 2*wall;
sink = (head_d-clearance)/2 / tan(head_angle/2);

assert(inside > 2*tooth_h, "Teeth must leave an opening");
assert(tooth_h > sink + 0.5, "Insufficient material below countersink");
assert(tooth_len/2 > hole_spacing/2 + head_d/2, "Head too close to end");
assert(corner_r > wall && corner_r < outer/2, "Invalid corner radius");
assert(tooth_w < inside - 2*(corner_r-wall), "Tooth exceeds flat wall");

module rounded_square(s, r) {
    hull() for (x=[-1,1], y=[-1,1])
        translate([x*(s/2-r), y*(s/2-r)]) circle(r=r);
}

module tube() {
    difference() {
        linear_extrude(height=length)
            difference() {
                rounded_square(outer, corner_r);
                rounded_square(inside, corner_r-wall);
            }
        for (a=[0:90:270], j=[-1,1])
            rotate([0,0,a])
                translate([0,-outer/2-eps,length/2+j*hole_spacing/2])
                    rotate([-90,0,0]) cylinder(h=wall+2*eps,d=clearance);
    }
}

// Local tooth coordinates have the mounting face at z=0 and working face at z=tooth_h.
module tooth() {
    difference() {
        rotate([90,0,0])
            linear_extrude(height=tooth_len,center=true)
                polygon(points=[
                    [-tooth_w/2,0], [tooth_w/2,0], [tooth_w/2,1],
                    [tooth_w/4,tooth_h], [-tooth_w/4,tooth_h]
                ]);
        for (j=[-1,1])
            translate([0,j*hole_spacing/2,0]) {
                translate([0,0,-eps])
                    cylinder(h=tooth_h+2*eps,d=clearance);
                translate([0,0,tooth_h-sink])
                    cylinder(h=sink+eps,d1=clearance,
                        d2=head_d+2*eps*tan(head_angle/2));
            }
    }
}

// Simplified hardware envelopes for assembly inspection only.
module hardware() {
    // Small display clearances keep separate reference parts from sharing faces.
    washer_top = -wall-0.2;
    color("silver") {
        translate([0,0,tooth_h-screw_len])
            cylinder(h=screw_len-sink,d=3.8);
        translate([0,0,tooth_h-sink-0.1])
            cylinder(h=sink+0.05,d1=3.8,d2=head_d-0.5);
        translate([0,0,washer_top-0.8])
            difference() {
                cylinder(h=0.8,d=9);
                translate([0,0,-eps]) cylinder(h=0.8+2*eps,d=4.3);
            }
        for (i=[0:1])
            translate([0,0,washer_top-0.8-0.05-3.2-i*3.25])
                difference() {
                    cylinder(h=3.2,r=7/sqrt(3),$fn=6);
                    translate([0,0,-eps]) cylinder(h=3.2+2*eps,d=4.2);
                }
    }
}

module fitted_tooth(a) {
    rotate([0,0,a])
        translate([0,-inside/2+0.1,length/2])
            rotate([-90,0,0]) {
                color("orange") tooth();
                for (j=[-1,1])
                    translate([0,j*hole_spacing/2,0]) hardware();
            }
}

if (part == "tube") tube();
else if (part == "tooth") tooth();
else if (part == "assembly" || part == "exploded") {
    color("lightsteelblue") tube();
    translate([0,0,part == "exploded" ? length+20 : 0])
        for (a=[0:90:270]) fitted_tooth(a);
}
else assert(false,"Unknown part");
