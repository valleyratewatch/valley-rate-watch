/* Phoenix housing market data. The monthly update edits only this MARKET object.
   Every figure comes from the source named beside it; never enter a number you cannot source. */
var MARKET={
 "updated": "Dec. 28, 2026",
 "period": "October 2026",
 "realtor": {
  "label": "Realtor.com listing data via FRED (Phoenix-Mesa-Scottsdale metro)",
  "url": "https://fred.stlouisfed.org/data/ACTLISCOU38060",
  "months": [
   "2024-10",
   "2024-11",
   "2024-12",
   "2025-01",
   "2025-02",
   "2025-03",
   "2025-04",
   "2025-05",
   "2025-06",
   "2025-07",
   "2025-08",
   "2025-09",
   "2025-10",
   "2025-11",
   "2025-12",
   "2026-01",
   "2026-02",
   "2026-03",
   "2026-04",
   "2026-05",
   "2026-06",
   "2026-07",
   "2026-08",
   "2026-09",
   "2026-10"
  ],
  "active": [
   15263,
   16064,
   15085,
   15866,
   17389,
   18702,
   19982,
   20347,
   19379,
   18159,
   16831,
   17144,
   18845,
   18975,
   17451,
   18946,
   19363,
   19695,
   19949,
   19517,
   18731,
   17661,
   17707,
   18437,
   20646
  ],
  "newListings": [
   7032,
   6292,
   4382,
   8300,
   8420,
   8516,
   8568,
   6804,
   6442,
   5814,
   6068,
   7066,
   7566,
   6400,
   4954,
   8556,
   8430,
   8670,
   8174,
   7452,
   6870,
   5854,
   6104,
   7322,
   6708
  ],
  "listPrice": [
   519450,
   515000,
   499995,
   512450,
   515000,
   520000,
   525000,
   525000,
   520000,
   505000,
   499000,
   499000,
   494997,
   489000,
   482500,
   489000,
   494993,
   497850,
   499000,
   498000,
   489500,
   481945,
   475000,
   475000,
   475000
  ]
 },
 "pr": {
  "label": "Phoenix REALTORS (single-family, via AZ Big Media, Nov. 28, 2026)",
  "url": "https://azbigmedia.com/real-estate/metro-phoenix-home-sales-drop-in-october-flattening-year-to-date-uptick/",
  "medianYTD": 480000,
  "medianMonthChange": -1.0,
  "inventory": 23044,
  "inventoryYoY": 10.6,
  "monthsSupply": 4.6,
  "monthsSupplyPrev": 4.1,
  "dom": 76,
  "domPrev": 79,
  "closedYoY": -17.9,
  "pendingYoY": -45.9,
  "newListYoY": -9.0,
  "listPct": 98,
  "afford": 70,
  "affordPrev": 76
 },
 "cmx": {
  "label": "Cromford Market Index and ARMLS-based figures (via AZ Big Media, Nov. 18, 2026)",
  "url": "https://azbigmedia.com/real-estate/metro-phoenix-housing-market-shifts-deeper-into-buyers-territory/",
  "activeListings": 27427,
  "activeYoY": 6.8,
  "underContract": 6347,
  "underContractYoY": -13.5,
  "closed": 5155,
  "closedYoY": -9.8,
  "medianPrice": 448000,
  "medianYoY": -1.5,
  "cmi": [
   [
    "Oct 2024",
    92.6
   ],
   [
    "Oct 2025",
    78.8
   ],
   [
    "Oct 2026",
    70.1
   ]
  ],
  "daysToContract": 50,
  "daysToContractPrev": 53
 },
 "cities": [
  {
   "n": "Scottsdale",
   "closed": 325,
   "median": 1100000,
   "pct": 97,
   "dom": 83
  },
  {
   "n": "Phoenix",
   "closed": 1034,
   "median": 470000,
   "pct": 98,
   "dom": 68
  },
  {
   "n": "Gilbert",
   "closed": 185,
   "median": 605000,
   "pct": 98,
   "dom": 76
  },
  {
   "n": "Chandler",
   "closed": 178,
   "median": 513000,
   "pct": 98,
   "dom": 59
  }
 ],
 "cityYTD": [
  {
   "n": "Phoenix",
   "median": 485000,
   "chg": 0.0,
   "dom": 65,
   "domPrev": 66
  },
  {
   "n": "Scottsdale",
   "median": 1250000,
   "chg": 5.9,
   "dom": 82,
   "domPrev": 79
  },
  {
   "n": "Mesa",
   "median": 486250,
   "chg": -0.8,
   "dom": 65,
   "domPrev": 68
  },
  {
   "n": "Avondale",
   "median": 419340,
   "chg": 0.1,
   "dom": 81,
   "domPrev": 77
  },
  {
   "n": "Buckeye",
   "median": 400000,
   "chg": -2.0,
   "dom": 86,
   "domPrev": 81
  },
  {
   "n": "Peoria",
   "median": 530000,
   "chg": 0.2,
   "dom": 73,
   "domPrev": 73
  }
 ],
 "zillow": {
  "label": "Zillow typical home values via Stacker (published Dec. 24, 2026)",
  "url": "https://stacker.com/stories/arizona/phoenix/cities-fastest-growing-home-prices-phoenix-metro-area-0",
  "period": "as published Dec. 24, 2026",
  "rows": [
   [
    "Paradise Valley",
    3580530,
    11
   ],
   [
    "Arlington",
    443412,
    6.5
   ],
   [
    "Fort McDowell",
    1025939,
    5.5
   ],
   [
    "Dudleyville",
    148138,
    5
   ],
   [
    "Valley Farms",
    283352,
    4.5
   ],
   [
    "Aguila",
    481843,
    4.2
   ],
   [
    "Scottsdale",
    854451,
    3.3
   ],
   [
    "Stanfield",
    289410,
    3.3
   ],
   [
    "Carefree",
    1269840,
    2.3
   ],
   [
    "Cave Creek",
    1039051,
    2.2
   ],
   [
    "New River",
    748116,
    1.4
   ],
   [
    "Rio Verde",
    821610,
    0.9
   ],
   [
    "Fountain Hills",
    656344,
    0.8
   ],
   [
    "Wittmann",
    500369,
    0.6
   ],
   [
    "Queen Creek",
    622064,
    0
   ],
   [
    "Oracle",
    511690,
    -0.1
   ],
   [
    "Gila Bend",
    208383,
    -0.3
   ],
   [
    "Gilbert",
    558343,
    -0.4
   ],
   [
    "Tonopah",
    403595,
    -0.7
   ],
   [
    "Mesa",
    422661,
    -0.9
   ],
   [
    "Tempe",
    452837,
    -0.9
   ],
   [
    "Litchfield Park",
    508549,
    -0.9
   ],
   [
    "Peoria",
    472153,
    -1.1
   ],
   [
    "Phoenix",
    397796,
    -1.3
   ],
   [
    "Avondale",
    387289,
    -1.4
   ],
   [
    "Casa Grande",
    311642,
    -1.6
   ],
   [
    "El Mirage",
    331970,
    -1.6
   ],
   [
    "Mammoth",
    129987,
    -2
   ],
   [
    "Coolidge",
    258295,
    -2.1
   ],
   [
    "San Manuel",
    140670,
    -3.6
   ]
  ]
 }
};
