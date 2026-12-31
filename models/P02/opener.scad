// P02 one-piece field opener, mm. Round and deburr finished surfaces.
$fn = 32;
eps = 0.01;
module grip() {
    // Rounded envelope 110 x 32 x 24.
    hull() for (x=[4,106], y=[-12,12], z=[-8,8])
        translate([x,y,z]) sphere(r=4);
}
module wedge() {
    // Two rectangular sections. Finish the tip to R1.5 and blend the shoulder.
    union() {
        translate([104,-9,-4]) cube([6+eps,18,8]);
        hull() {
        translate([110-eps,-9,-4]) cube([eps,18,8]);
        translate([150-eps,-3,-1.5]) cube([eps,6,3]);
        }
    }
}
union() { grip(); wedge(); }
