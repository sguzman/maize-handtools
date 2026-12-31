// P01 field grip, mm. Insert dimensions are placeholders. Verify supplier data.
part = "assembly"; // block, handle, assembly
$fn = 40;
block_l = 90;
block_w = 55;
block_h = 30;
groove_depth = 16;
pilot_d = 8;
pilot_depth = 10;
handle_l = 100;
handle_d = 30;
eps = 0.05;
assert(block_h-groove_depth-pilot_depth >= 4, "Insufficient web above insert");

module block() {
    difference() {
        cube([block_l,block_w,block_h]);
        translate([-eps,0,0]) rotate([90,0,90])
            linear_extrude(height=block_l+2*eps)
                polygon([[block_w/2-groove_depth-eps,block_h+eps],
                         [block_w/2+groove_depth+eps,block_h+eps],
                         [block_w/2,block_h-groove_depth]]);
        translate([block_l/2,block_w/2,-eps])
            cylinder(h=pilot_depth+eps,d=pilot_d);
    }
}
module handle() {
    union() {
        rotate_extrude()
            polygon(points=[[0,-handle_l],[handle_d/2-2,-handle_l],
                [handle_d/2,-handle_l+2],[handle_d/2,-2],
                [handle_d/2-2,0],[0,0]]);
        // Stud envelope only. Threads and insert are purchased hardware.
        translate([0,0,-eps]) cylinder(h=8+eps,d=6);
    }
}
if (part=="block") block();
else if (part=="handle") handle();
else if (part=="assembly") {
    color("tan") block();
    color("sienna") translate([block_l/2,block_w/2,0]) handle();
} else assert(false,"Unknown part");
