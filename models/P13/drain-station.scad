// P13 R0. Stainless drain cradle. Pan and colander are purchased envelopes.
part="assembly"; // top, leg, foot, gusset, assembly
eps=0.05;
$fn=64;
module top_plate(){
    difference(){
        cube([400,400,3]);
        translate([200,200,-eps]) cylinder(d=270,h=3+2*eps);
    }
}
module leg(){
    difference(){
        cube([25,25,160]);
        translate([2,2,-eps]) cube([21,21,160+2*eps]);
    }
}
module foot(){
    difference(){
        cube([50,50,3]);
        translate([7,25,-eps]) cylinder(d=6.5,h=3+2*eps);
    }
}
module gusset(){
    linear_extrude(3) polygon([[0,0],[40,0],[0,40]]);
}
if(part=="top") top_plate();
else if(part=="leg") leg();
else if(part=="foot") foot();
else if(part=="gusset") gusset();
else if(part=="assembly") {
    color("silver") {
        for(x=[0,350],y=[0,350]) translate([x,y,0])
            if(x==0) foot();
            else translate([50,0,0]) mirror([1,0,0]) foot();
        for(x=[12.5,362.5],y=[12.5,362.5]) translate([x,y,3]) leg();
        translate([0,0,163]) top_plate();
        for(y=[25,375]){
            translate([37.5,y-1.5,163]) rotate([-90,0,0]) gusset();
            translate([362.5,y-1.5,163]) rotate([-90,0,0]) mirror([1,0,0]) gusset();
        }
        for(x=[25,375]){
            translate([x+1.5,37.5,163]) rotate([0,0,90]) rotate([-90,0,0]) gusset();
            translate([x+1.5,362.5,163]) rotate([0,0,90]) rotate([-90,0,0]) mirror([1,0,0]) gusset();
        }
    }
    // Purchased pan and basket envelopes, not fabrication models.
    color("slategray",0.4) translate([50,50,0]) cube([300,300,55]);
    color("lightsteelblue",0.45) translate([200,200,70])
        difference(){ cylinder(d=260,h=96); translate([0,0,3]) cylinder(d=254,h=96); }
    color("lightsteelblue",0.45) translate([200,200,166])
        difference(){ cylinder(d=310,h=6); translate([0,0,-eps]) cylinder(d=260,h=6+2*eps); }
} else assert(false,"Unknown part");
