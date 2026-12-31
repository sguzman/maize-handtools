// P11 R0. Storage bins are purchased and do not contact the timber with food.
part="assembly"; // leg, long, short, slat, assembly
module leg(){cube([40,40,100]);}
module long_rail(){cube([720,40,40]);}
module short_rail(){cube([40,320,40]);}
module slat(){cube([800,40,20]);}
if(part=="leg") leg();
else if(part=="long") long_rail();
else if(part=="short") short_rail();
else if(part=="slat") slat();
else if(part=="assembly") color("burlywood") {
    for(x=[0,760],y=[0,360]) translate([x,y,0]) leg();
    for(y=[0,360]) translate([40,y,60]) long_rail();
    for(x=[0,760]) translate([x,40,60]) short_rail();
    for(y=[0,51,102,153,204,255,306,360]) translate([0,y,100]) slat();
} else assert(false,"Unknown part");
