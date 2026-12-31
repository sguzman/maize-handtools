// P07 R0. Two-piece sleeve for an existing round crate handle. Millimetres.
// The crate and its integral handle retain the load. Model is not a load rating.
part = "assembly"; // upper, lower, assembly
bar_d = 8;
bore_d = bar_d + 0.5;
gap = 0.5;
eps = 0.05;
$fn = 48;
module blank() {
    multmatrix([[0,0,1,-50],[1,0,0,0],[0,1,0,0],[0,0,0,1]])
        linear_extrude(100) offset(r=5) square([26,22],center=true);
}
module shell(upper=true) {
    difference() {
        intersection() {
            blank();
            if (upper) translate([-51,-19,gap/2]) cube([102,38,17]);
            else translate([-51,-19,-17-gap/2]) cube([102,38,17]);
        }
        rotate([0,90,0]) translate([0,0,-51]) cylinder(d=bore_d,h=102);
        for (x=[-34,34], y=[-10,10]) {
            translate([x,y,-18]) cylinder(d=4.5,h=36);
            if (upper) translate([x,y,9]) cylinder(d=8.5,h=9);
            else translate([x,y,-18]) cylinder(r=7.2/sqrt(3),h=6.5,$fn=6);
        }
    }
}
if (part=="upper") shell(true);
else if (part=="lower") shell(false);
else if (part=="assembly") {
    color("lightsteelblue") shell(true);
    color("steelblue") shell(false);
    color("silver") rotate([0,90,0]) translate([0,0,-65]) cylinder(d=bar_d,h=130);
} else assert(false,"Unknown part");
