/* Rate board. To update each week, edit only this RATES block.
   y30 and y15: Freddie Mac weekly survey (5 weekly points, oldest first).
   fha30 and va30: Mortgage News Daily daily index (up to 5 points, oldest first; a different source from Freddie Mac). */
var RATES={
  y30:{label:"30-year fixed",asof:"Nov. 25, 2026",yearAgo:6.23,series:[["Oct 29",7.24],["Nov 5",7.18],["Nov 12",7.11],["Nov 19",7.28],["Nov 25",7.21]]},
  y15:{label:"15-year fixed",asof:"Nov. 12, 2026",yearAgo:5.49,series:[["Oct 15",6.71],["Oct 22",6.68],["Oct 29",6.60],["Nov 5",6.57],["Nov 12",6.45]]},
  fha30:{label:"30-year FHA",asof:"Nov. 30, 2026",src:"Mortgage News Daily",series:[["Nov 25",6.95],["Nov 30",6.99]]},
  va30:{label:"30-year VA",asof:"Nov. 30, 2026",src:"Mortgage News Daily",series:[["Nov 25",6.96],["Nov 30",7.01]]}
};
