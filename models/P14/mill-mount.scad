// P14 R0. Board and backing plate for an existing clamp-on wet mill.
part="assembly"; // board, plate, assembly
eps=0.05;
$fn=48;
module board(){
    difference(){
        linear_extrude(25) offset(r=6) translate([6,6]) square([488,288]);
        for(x=[25,475],y=[110,270])
            translate([x,y,-eps]) cylinder(d=9,h=25+2*eps);
        for(x=[210,290],y=[10,60]){
            translate([x,y,-eps]) cylinder(d=5.5,h=25+2*eps);
            translate([x,y,22.75]) cylinder(d1=5.5,d2=10,h=2.25+eps);
        }
    }
}
module plate(){
    difference(){
        cube([100,70,3]);
        for(x=[10,90],y=[10,60])
            translate([x,y,-eps]) cylinder(d=5.5,h=3+2*eps);
    }
}
if(part=="board") board();
else if(part=="plate") plate();
else if(part=="assembly"){
    color("burlywood") board();
    color("silver") translate([200,0,-3]) plate();
} else assert(false,"Unknown part");
