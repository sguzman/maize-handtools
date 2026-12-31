// P09 R0. Timber and roof are nominal. Commercial trays shown as envelopes.
part="assembly"; // post, long, short, runner, wedge, batten, edge, rearstrap, sidestrap, assembly
$fn=32;
angle=atan(0.1);
module post() { cube([40,40,600]); }
module long_rail() { cube([920,40,40]); }
module short_rail() { cube([40,520,40]); }
module runner() { cube([40,600,40]); }
module wedge() {
    multmatrix([[0,0,1,0],[1,0,0,0],[0,1,0,0],[0,0,0,1]])
        linear_extrude(40) polygon([[0,0],[600,0],[600,70],[0,10]]);
}
module batten() { cube([920,40,20]); }
module edge_batten() { cube([40,600*sqrt(1.01),20]); }
module strap(dx,dz) {
    linear_extrude(2) difference() {
        hull() for (p=[[0,0],[dx,dz]]) translate(p) circle(d=25);
        for (p=[[0,0],[dx,dz]]) translate(p) circle(d=6.5);
    }
}
module rearstrap() { strap(962,550); }
module sidestrap() { strap(562,520); }
module rear(x,z,flip=false,layer=0) {
    // local x,z -> world x,z, extrusion points toward front
    multmatrix([[1,0,0,x],[0,0,-1,602+2*layer],[0,1,0,z],[0,0,0,1]])
        strap(flip?-962:962,550);
}
module side(x,y,z,flip=false) {
    multmatrix([[0,0,1,x],[1,0,0,y],[0,1,0,z],[0,0,0,1]])
        strap(flip?-562:562,520);
}
module tray_envelope() {
    // 15-inch commercial mesh tray, height illustrative. Verify frame and support.
    color("silver") difference() {
        union() {
            difference() {
                cube([381,381,15]);
                translate([12,12,3]) cube([357,357,13]);
            }
        }
        for (x=[20:40:360],y=[20:40:360])
            translate([x,y,-1]) cylinder(d=30,h=5,$fn=12);
    }
}
module assembly() {
    color("burlywood") {
        for (x=[0,960],y=[0,560]) translate([x,y,0]) post();
        for (z=[100,360]) {
            for (y=[0,560]) translate([40,y,z]) long_rail();
            for (x=[0,960]) translate([x,40,z]) short_rail();
            for (x=[70,430,530,890]) translate([x,0,z+40]) runner();
        }
        for (x=[0,960]) translate([x,0,600]) wedge();
        for (x=[0,960]) translate([x,0,610]) rotate([angle,0,0]) edge_batten();
        for (y=[50,300,550]) translate([40,y,610+0.1*y])
            rotate([angle,0,0]) batten();
    }
    color("slategray") {
        rear(19,25,false,0); rear(981,25,true,1);
        side(-4,19,40); side(-2,581,40,true);
        side(1000,19,40); side(1002,581,40,true);
    }
    for (x=[79.5,539.5],z=[180,440])
        translate([x,109.5,z]) tray_envelope();
    // Roof sheet envelope. Actual corrugation and fixings are supplier-specific.
    color("lightgray",0.65) translate([-50,-50,625.1])
        rotate([angle,0,0]) cube([1100,700*sqrt(1.01),1]);
}
if (part=="post") post();
else if (part=="long") long_rail();
else if (part=="short") short_rail();
else if (part=="runner") runner();
else if (part=="wedge") wedge();
else if (part=="batten") batten();
else if (part=="edge") edge_batten();
else if (part=="rearstrap") rearstrap();
else if (part=="sidestrap") sidestrap();
else if (part=="assembly") assembly();
else assert(false,"Unknown part");
