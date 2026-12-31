// P10 R0. Two identical rings clamp a purchased food-contact mesh.
part="assembly"; // ring, assembly
eps=0.05;
$fn=40;
module ring() {
    difference() {
        cube([400,300,8]);
        translate([30,30,-eps]) cube([340,240,8+2*eps]);
        for (x=[50,150,250,350],y=[10,290])
            translate([x,y,-eps]) cylinder(d=4.5,h=8+2*eps);
        for (x=[10,390],y=[100,200])
            translate([x,y,-eps]) cylinder(d=4.5,h=8+2*eps);
    }
}
if (part=="ring") ring();
else if (part=="assembly") {
    color("lightsteelblue") ring();
    // Mesh shown as a sheet envelope; actual opening depends on selected mesh.
    color("silver") translate([15,15,8]) difference() {
        cube([370,270,1]);
        for (x=[5:10:365],y=[5:10:265])
            translate([x,y,-eps]) cylinder(d=7,h=1+2*eps,$fn=12);
    }
    color("steelblue") translate([0,0,9]) ring();
} else assert(false,"Unknown part");
