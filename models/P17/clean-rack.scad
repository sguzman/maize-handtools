// P17 R0. Welded stainless rack for clean utensils only. Millimetres.
// Commercial catch pan and wash basins are separate.
part="assembly"; // long, short, peg, foot, assembly
$fn=32;
module long_rod(){cylinder(d=6,h=300);}
module short_rod(){cylinder(d=6,h=220);}
module peg(){union(){cylinder(d=6,h=97);translate([0,0,97]) sphere(d=6);}}
module foot(){cylinder(d=6,h=18);}
if(part=="long") long_rod();
else if(part=="short") short_rod();
else if(part=="peg") peg();
else if(part=="foot") foot();
else if(part=="assembly") color("silver"){
    for(y=[0,40,110,180,220]) translate([0,y,18]) rotate([0,90,0]) long_rod();
    for(x=[0,30,90,150,210,270,300]) translate([x,0,18]) rotate([-90,0,0]) short_rod();
    for(x=[30,90,150,210,270],y=[40,110,180]) translate([x,y,18]) peg();
    for(x=[0,300],y=[0,220]) translate([x,y,0]) foot();
} else assert(false,"Unknown part");
