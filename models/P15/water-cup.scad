// P15 R0. Nominal 50.27 mL water cup. Machine from documented food-contact stock.
part="cup";
eps=0.05;
$fn=96;
if(part=="cup") difference(){
    union(){
        cylinder(d=50,h=45);
        translate([0,0,28]) linear_extrude(8)
            hull(){ translate([25,0]) circle(r=8); translate([105,0]) circle(r=8); }
    }
    translate([0,0,5]) cylinder(d=40,h=40+eps);
} else assert(false,"Unknown part");
