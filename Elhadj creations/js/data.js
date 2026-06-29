/* ============================================================
   College Hoops: My Player — Data
   Real high-major schools, conferences, colors.
   Rosters around the player are GENERATED (NIL-safe).
   ============================================================ */

const CONFERENCES = {
  ACC:       'Atlantic Coast Conference',
  B1G:       'Big Ten',
  B12:       'Big 12',
  SEC:       'Southeastern Conference',
  BE:        'Big East',
};

/* Real schools. colors: [primary, secondary]. */
const SCHOOLS = [
  // ---- ACC ----
  { id:'duke',   name:'Duke',            mascot:'Blue Devils',  abbr:'DUKE', conf:'ACC', colors:['#001A57','#ffffff'], prestige:96 },
  { id:'unc',    name:'North Carolina',  mascot:'Tar Heels',    abbr:'UNC',  conf:'ACC', colors:['#4B9CD3','#ffffff'], prestige:94 },
  { id:'lou',    name:'Louisville',      mascot:'Cardinals',    abbr:'LOU',  conf:'ACC', colors:['#AD0000','#000000'], prestige:82 },
  { id:'uva',    name:'Virginia',        mascot:'Cavaliers',    abbr:'UVA',  conf:'ACC', colors:['#232D4B','#F84C1E'], prestige:84 },
  { id:'mia',    name:'Miami',           mascot:'Hurricanes',   abbr:'MIA',  conf:'ACC', colors:['#F47321','#005030'], prestige:80 },
  { id:'syr',    name:'Syracuse',        mascot:'Orange',       abbr:'SYR',  conf:'ACC', colors:['#F76900','#0B2240'], prestige:81 },

  // ---- Big Ten ----
  { id:'mich',   name:'Michigan',        mascot:'Wolverines',   abbr:'MICH', conf:'B1G', colors:['#00274C','#FFCB05'], prestige:86 },
  { id:'msu',    name:'Michigan State',  mascot:'Spartans',     abbr:'MSU',  conf:'B1G', colors:['#18453B','#ffffff'], prestige:87 },
  { id:'pur',    name:'Purdue',          mascot:'Boilermakers', abbr:'PUR',  conf:'B1G', colors:['#CEB888','#000000'], prestige:88 },
  { id:'ind',    name:'Indiana',         mascot:'Hoosiers',     abbr:'IND',  conf:'B1G', colors:['#990000','#ffffff'], prestige:83 },
  { id:'ill',    name:'Illinois',        mascot:'Fighting Illini',abbr:'ILL',conf:'B1G', colors:['#13294B','#E84A27'], prestige:82 },
  { id:'osu',    name:'Ohio State',      mascot:'Buckeyes',     abbr:'OSU',  conf:'B1G', colors:['#BB0000','#666666'], prestige:81 },
  { id:'wis',    name:'Wisconsin',       mascot:'Badgers',      abbr:'WIS',  conf:'B1G', colors:['#C5050C','#ffffff'], prestige:80 },
  { id:'ucla',   name:'UCLA',            mascot:'Bruins',       abbr:'UCLA', conf:'B1G', colors:['#2D68C4','#F2A900'], prestige:85 },

  // ---- Big 12 ----
  { id:'kan',    name:'Kansas',          mascot:'Jayhawks',     abbr:'KU',   conf:'B12', colors:['#0051BA','#E8000D'], prestige:95 },
  { id:'hou',    name:'Houston',         mascot:'Cougars',      abbr:'HOU',  conf:'B12', colors:['#C8102E','#ffffff'], prestige:90 },
  { id:'bay',    name:'Baylor',          mascot:'Bears',        abbr:'BAY',  conf:'B12', colors:['#003015','#FFB81C'], prestige:86 },
  { id:'isu',    name:'Iowa State',      mascot:'Cyclones',     abbr:'ISU',  conf:'B12', colors:['#C8102E','#F1BE48'], prestige:81 },
  { id:'tex',    name:'Texas Tech',      mascot:'Red Raiders',  abbr:'TTU',  conf:'B12', colors:['#CC0000','#000000'], prestige:82 },
  { id:'ariz',   name:'Arizona',         mascot:'Wildcats',     abbr:'ARIZ', conf:'B12', colors:['#003366','#CC0033'], prestige:87 },

  // ---- SEC ----
  { id:'uk',     name:'Kentucky',        mascot:'Wildcats',     abbr:'UK',   conf:'SEC', colors:['#0033A0','#ffffff'], prestige:93 },
  { id:'aub',    name:'Auburn',          mascot:'Tigers',       abbr:'AUB',  conf:'SEC', colors:['#0C2340','#E87722'], prestige:86 },
  { id:'tenn',   name:'Tennessee',       mascot:'Volunteers',   abbr:'TENN', conf:'SEC', colors:['#FF8200','#ffffff'], prestige:85 },
  { id:'ala',    name:'Alabama',         mascot:'Crimson Tide', abbr:'BAMA', conf:'SEC', colors:['#9E1B32','#ffffff'], prestige:84 },
  { id:'ark',    name:'Arkansas',        mascot:'Razorbacks',   abbr:'ARK',  conf:'SEC', colors:['#9D2235','#ffffff'], prestige:80 },
  { id:'fla',    name:'Florida',         mascot:'Gators',       abbr:'FLA',  conf:'SEC', colors:['#0021A5','#FA4616'], prestige:82 },

  // ---- Big East ----
  { id:'uconn',  name:'UConn',           mascot:'Huskies',      abbr:'UCONN',conf:'BE',  colors:['#000E2F','#ffffff'], prestige:91 },
  { id:'nova',   name:'Villanova',       mascot:'Wildcats',     abbr:'NOVA', conf:'BE',  colors:['#00205B','#13B5EA'], prestige:85 },
  { id:'mark',   name:'Marquette',       mascot:'Golden Eagles',abbr:'MARQ', conf:'BE',  colors:['#003366','#FFCC00'], prestige:82 },
  { id:'cuse',   name:'Creighton',       mascot:'Bluejays',     abbr:'CREI', conf:'BE',  colors:['#005CA9','#ffffff'], prestige:81 },
  { id:'sju',    name:'St. John\'s',     mascot:'Red Storm',    abbr:'SJU',  conf:'BE',  colors:['#BA0C2F','#ffffff'], prestige:79 },
  { id:'xav',    name:'Xavier',          mascot:'Musketeers',   abbr:'XAV',  conf:'BE',  colors:['#0C2340','#9EA2A2'], prestige:78 },
];

const POSITIONS = ['PG','SG','SF','PF','C'];

const POSITION_NAMES = {
  PG:'Point Guard', SG:'Shooting Guard', SF:'Small Forward', PF:'Power Forward', C:'Center'
};

/* Archetypes shape starting attributes + growth. */
const ARCHETYPES = [
  { id:'sharp',   name:'Sharpshooter',    pos:['SG','SF','PG'], desc:'Elite shooter. Lights it up from deep.',
    base:{ shooting:82, finishing:68, playmaking:64, defense:62, speed:74, strength:55, rebounding:48 } },
  { id:'slasher', name:'Slasher',         pos:['SG','SF','PG'], desc:'Attacks the rim, finishes through contact.',
    base:{ shooting:64, finishing:84, playmaking:66, defense:64, speed:84, strength:64, rebounding:52 } },
  { id:'floor',   name:'Floor General',   pos:['PG','SG'],      desc:'Pass-first maestro who controls tempo.',
    base:{ shooting:70, finishing:66, playmaking:86, defense:66, speed:80, strength:54, rebounding:48 } },
  { id:'twoway',  name:'Two-Way Wing',    pos:['SF','SG','PF'], desc:'Locks up the other team\'s best scorer.',
    base:{ shooting:72, finishing:72, playmaking:64, defense:86, speed:78, strength:70, rebounding:62 } },
  { id:'glue',    name:'Stretch Big',     pos:['PF','C'],       desc:'Big who spaces the floor and protects the rim.',
    base:{ shooting:76, finishing:74, playmaking:56, defense:78, speed:60, strength:78, rebounding:80 } },
  { id:'paint',   name:'Paint Beast',     pos:['C','PF'],       desc:'Dominates the glass and the block.',
    base:{ shooting:48, finishing:84, playmaking:50, defense:80, speed:58, strength:88, rebounding:90 } },
];

const ATTR_KEYS = ['shooting','finishing','playmaking','defense','speed','strength','rebounding'];
const ATTR_LABELS = {
  shooting:'Shooting', finishing:'Finishing', playmaking:'Playmaking',
  defense:'Defense', speed:'Speed', strength:'Strength', rebounding:'Rebounding'
};

/* Badges unlock as you hit milestones. */
const BADGES = [
  { id:'deadeye',   name:'Deadeye',       req:'40% from three in a season',      tier:'gold'   },
  { id:'ankle',     name:'Ankle Breaker', req:'25+ assists in 3 straight games', tier:'silver' },
  { id:'poster',    name:'Posterizer',    req:'Average 8+ finishing buckets',     tier:'gold'   },
  { id:'lockdown',  name:'Lockdown',      req:'2.0+ steals per game',            tier:'gold'   },
  { id:'glass',     name:'Glass Cleaner', req:'10+ rebounds per game',           tier:'silver' },
  { id:'closer',    name:'Clutch Closer', req:'Win a game with a buzzer-beater', tier:'gold'   },
  { id:'iron',      name:'Iron Man',      req:'Play a full season, no rest',     tier:'bronze' },
];

/* Name pools for generated roster players (fictional). */
const FIRST_NAMES = ['Jalen','Marcus','DeAndre','Tyrese','Cameron','Brandon','Isaiah','Malik','Tre','Jaylen',
  'Keon','Darius','Xavier','Amari','Caleb','Jordan','Devin','Quentin','Rashad','Terrence',
  'Elijah','Khalil','Donovan','Jamal','Cole','Bryce','Mason','Trey','Zion','Anthony',
  'Julian','Kobe','Dexter','Omari','Nasir','Princeton','Deonte','Javon','Tariq','Roman'];
const LAST_NAMES = ['Williams','Johnson','Carter','Robinson','Thompson','Mitchell','Brooks','Hayes','Coleman','Bryant',
  'Foster','Reed','Bell','Greene','Walker','Watkins','Bowman','Pierce','Sutton','Powell',
  'Reeves','Daniels','Holloway','Frazier','Maddox','Vaughn','Barnes','Drummond','Ellis','Caldwell',
  'Okafor','Mensah','Adebayo','Traore','Diallo','Dembele','Banks','Crawford','Sanders','Dixon'];

/* Helpers */
function rnd(n){ return Math.floor(Math.random()*n); }
function pick(arr){ return arr[rnd(arr.length)]; }
function clamp(v,lo,hi){ return Math.max(lo, Math.min(hi, v)); }
function randName(){ return pick(FIRST_NAMES)+' '+pick(LAST_NAMES); }
function schoolById(id){ return SCHOOLS.find(s=>s.id===id); }
function schoolsInConf(conf){ return SCHOOLS.filter(s=>s.conf===conf); }
