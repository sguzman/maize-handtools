// P16 R0. Separate lift-off frame and base. Volume is not a mass calibration.
part="assembly"; // frame, base, assembly
eps=0.05;
$fn=48;
module outline(){
    offset(r=6) translate([6,6]) square([88,58]);
}
module frame(){
    difference(){
        linear_extrude(20) outline();
        translate([20,15,-eps]) linear_extrude(20+2*eps)
            offset(r=4) translate([4,4]) square([52,32]);
    }
}
module base(){linear_extrude(6) outline();}
if(part=="frame") frame();
else if(part=="base") base();
else if(part=="assembly"){
    color("lightsteelblue") base();
    color("steelblue") translate([0,0,6]) frame();
} else assert(false,"Unknown part");
