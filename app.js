const GITHUB_REPO = ''; // Optional: e.g. 'username/repo-name' (auto-detected on GitHub Pages)

function getGitHubRepoPath() {
  if (GITHUB_REPO.trim()) return GITHUB_REPO.trim();
  const hostname = window.location.hostname;
  if (!hostname.endsWith(".github.io")) return null;
  const owner = hostname.replace(/\.github\.io$/, "");
  const repo = window.location.pathname.split("/").filter(Boolean)[0] || hostname;
  return owner ? `${owner}/${repo}` : null;
}

function roundGpsCoordinates(coordinates) {
  return Array.isArray(coordinates)
    ? coordinates.map(point => Array.isArray(point)
      ? point.map(value => Number(Number(value).toFixed(5)))
      : point)
    : [];
}

function getShareableRoute(route) {
  const shareableRoute = { ...route };
  delete shareableRoute.mappingFailed;
  shareableRoute.coords = roundGpsCoordinates(route.coords);
  shareableRoute.mapCoords = roundGpsCoordinates(route.mapCoords || route.coords);
  return shareableRoute;
}

function buildSubmitRouteUrl(route) {
  const repoPath = getGitHubRepoPath();
  if (!repoPath) return null;
  const title = `[New Route] ${route.name} (${route.activity})`;
  const start = route.mapCoords?.[0] || route.coords?.[0] || [0, 0];
  const startCoordinates = `${Number(start[0]).toFixed(5)}, ${Number(start[1]).toFixed(5)}`;
  const body = [
    "## Route details",
    `- Name: ${route.name}`,
    `- Activity: ${route.activity}`,
    `- Difficulty: ${route.difficulty}`,
    `- Distance: ${Number(route.distanceMi).toFixed(1)} mi`,
    `- Elevation Gain: ${Number(route.elevationFt || 0)} ft`,
    `- Surface: ${route.surface}`,
    `- Start Coordinates (lat, lng): ${startCoordinates}`,
    `- Safety/Access Tip: ${route.notes?.beginnerTip || "Not provided"}`,
    "",
    "## Route object",
    "Review the route and copy this object into the routes array:",
    "",
    "```json",
    JSON.stringify(getShareableRoute(route), null, 2),
    "```"
  ].join("\n");
  return `https://github.com/${repoPath}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
}

function openRouteIssue(url) {
  try {
    window.open(url, "_blank", "noopener,noreferrer");
  } catch (error) {
    console.info("Could not open the route submission:", error.message);
    showToast("Could not open GitHub Issues. You can copy the route JSON from the local preview.");
  }
}

async function copyRouteJson(route) {
  const routeJson = JSON.stringify(getShareableRoute(route), null, 2);
  try {
    if (!navigator.clipboard?.writeText) throw new Error("Clipboard access is unavailable");
    await navigator.clipboard.writeText(routeJson);
    showToast("Route JSON copied. GitHub Issues will open automatically once this is deployed to GitHub Pages.");
  } catch (error) {
    console.info("Could not copy route JSON to the clipboard:", error.message);
    try {
      window.prompt("Copy this route JSON. GitHub Issues sharing will be available when deployed to GitHub Pages:", routeJson);
    } catch (promptError) {
      console.info("Could not open the route JSON copy prompt:", promptError.message);
    }
    showToast("Copy the route JSON from the prompt; GitHub Issues sharing activates on GitHub Pages.");
  }
}

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

function safeGet(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : JSON.parse(value);
  } catch (_) {
    return fallback;
  }
}
function safeSet(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) {}
}

const seedRoutes = [
  {
    id: "crissy-marina",
    name: "Crissy Field & Marina Loop",
    activity: "Run",
    difficulty: "Easy",
    distanceMi: 6,
    elevationFt: 64,
    estTime: "35–45 min",
    surface: "Paved",
    elevationProfile: [18,20,22,25,23,21,20,18,17,19,21,18],
    heatCount: 92,
    coords: [[37.803845,-122.46505],[37.803708,-122.458682],[37.802612,-122.452507],[37.802373,-122.446077],[37.802836,-122.438807],[37.804766,-122.432833],[37.806006,-122.427171],[37.807214,-122.421985],[37.803845,-122.46505]],
    notes: { lighting:"Good in daylight; limited after dark", waterRestrooms:"Restrooms and fountains near Crissy Field", bestTime:"Morning or sunset", beginnerTip:"Flat, wide paths; turn around early if needed" }
  },
  {
    id: "golden-gate-park",
    name: "Golden Gate Park Cross-Park Run",
    activity: "Run",
    difficulty: "Moderate",
    distanceMi: 3.8,
    elevationFt: 120,
    estTime: "42–55 min",
    surface: "Paved",
    elevationProfile: [58,62,67,72,69,65,63,66,71,68,61,57],
    heatCount: 88,
    coords: [[37.767863,-122.510113],[37.768755,-122.502728],[37.769405,-122.495004],[37.769981,-122.487453],[37.770876,-122.480245],[37.771581,-122.472157],[37.770422,-122.466049],[37.768901,-122.459398]],
    notes: { lighting:"Good along main roads; dimmer on side paths", waterRestrooms:"Frequent parkside facilities", bestTime:"Early morning before traffic", beginnerTip:"Use the marked shared-use lane and keep a steady effort" }
  },
  {
    id: "embarcadero",
    name: "Embarcadero Waterfront Run",
    activity: "Run",
    difficulty: "Easy",
    distanceMi: 3.6,
    elevationFt: 40,
    estTime: "45–60 min",
    surface: "Paved",
    elevationProfile: [12,13,14,13,12,11,12,13,12,11,10,12],
    heatCount: 79,
    coords: [[37.792689,-122.391115],[37.795127,-122.393154],[37.79851,-122.397183],[37.802242,-122.401405],[37.806977,-122.407017],[37.810375,-122.41078],[37.806143,-122.401181],[37.800147,-122.394368]],
    notes: { lighting:"Bright urban lighting", waterRestrooms:"Water and facilities along the Embarcadero", bestTime:"Sunrise or after work", beginnerTip:"Avoid rush hour crowds and watch curb crossings" }
  },
  {
    id: "hawk-hill",
    name: "Hawk Hill Marin Road",
    activity: "Road",
    difficulty: "Hard",
    distanceMi: 17.6,
    elevationFt: 1280,
    estTime: "55–75 min",
    surface: "Paved",
    elevationProfile: [180,245,330,420,510,690,820,980,1120,1260,1180,1050],
    heatCount: 86,
    coords: [[37.832243,-122.477926],[37.835075,-122.489475],[37.837251,-122.498447],[37.84323,-122.509063],[37.841658,-122.513584],[37.846663,-122.525529],[37.842551,-122.532829],[37.843044,-122.523538]],
    notes: { lighting:"Poor after sunset; exposed at upper elevations", waterRestrooms:"Very limited; carry water", bestTime:"Clear weekday mornings", beginnerTip:"Use low gears and pull far right on narrow sections" }
  },
  {
    id: "paradise-loop",
    name: "Paradise Loop Road",
    activity: "Road",
    difficulty: "Moderate",
    distanceMi: 14.2,
    elevationFt: 760,
    estTime: "75–105 min",
    surface: "Paved",
    elevationProfile: [15,28,55,92,140,210,180,145,110,75,40,22],
    heatCount: 73,
    coords: [[37.894722,-122.487581],[37.900256,-122.497962],[37.90627,-122.503337],[37.911927,-122.515425],[37.907181,-122.525822],[37.899916,-122.53633],[37.891283,-122.527127],[37.885832,-122.510247],[37.894722,-122.487581]],
    notes: { lighting:"Good daytime; limited low-light facilities", waterRestrooms:"Stops available in Mill Valley and Corte Madera", bestTime:"Morning before wind and weekend traffic", beginnerTip:"Expect rolling hills; ride predictably and stay visible" }
  },
  {
    id: "twin-peaks",
    name: "Twin Peaks Climb Road",
    activity: "Road",
    difficulty: "Moderate",
    distanceMi: 4.6,
    elevationFt: 890,
    estTime: "45–65 min",
    surface: "Paved",
    elevationProfile: [150,220,310,390,470,540,620,710,820,900,760,580],
    heatCount: 68,
    coords: [[37.751301,-122.448569],[37.754245,-122.450872],[37.75815,-122.454498],[37.761185,-122.451917],[37.763946,-122.448239],[37.755814,-122.444247],[37.752609,-122.44376],[37.749902,-122.446084]],
    notes: { lighting:"Street lighting on lower roads; summit can be dark", waterRestrooms:"No reliable summit facilities", bestTime:"Clear daylight hours", beginnerTip:"Climb below threshold and use the shoulder when available" }
  },
  {
    id: "mount-sutro",
    name: "Mount Sutro Urban Trail Run",
    activity: "Run",
    difficulty: "Moderate",
    distanceMi: 3.2,
    elevationFt: 350,
    estTime: "45–70 min",
    surface: "Mixed",
    elevationProfile: [260,300,350,410,460,520,480,430,380,330,290,270],
    heatCount: 61,
    coords: [[37.753649,-122.452315],[37.757197,-122.4548],[37.760161,-122.45637],[37.763209,-122.454089],[37.765585,-122.451716],[37.763835,-122.448217],[37.760195,-122.446979],[37.75657,-122.448917]],
    notes: { lighting:"Dense tree cover; very dark under canopy", waterRestrooms:"Limited near trailheads", bestTime:"Dry morning or early afternoon", beginnerTip:"Walk uncertain roots and loose turns on the first lap" }
  },
  {
    id: "tennessee-valley",
    name: "Tennessee Valley–Miwok",
    activity: "MTB",
    difficulty: "Moderate",
    distanceMi: 10,
    elevationFt: 980,
    estTime: "60–90 min",
    surface: "Mixed",
    elevationProfile: [30,65,130,220,340,460,590,650,540,380,180,70],
    heatCount: 82,
    coords: [[37.862802,-122.537546],[37.868071,-122.546013],[37.871051,-122.544706],[37.876609,-122.552556],[37.881126,-122.55798],[37.876369,-122.551743],[37.871177,-122.54459],[37.865147,-122.538678]],
    notes: { lighting:"Open ridges are clear; low sections are shaded", waterRestrooms:"Restroom and seasonal water at Tennessee Valley", bestTime:"Cool morning with low wind", beginnerTip:"Descend at walking speed until you know the switchbacks" }
  },
  {
    id: "sweeney-ridge",
    name: "Sweeney Ridge Trail Run",
    activity: "Run",
    difficulty: "Hard",
    distanceMi: 5.8,
    elevationFt: 1000,
    estTime: "75–120 min",
    surface: "Mixed",
    elevationProfile: [120,240,380,520,680,840,1010,1180,1320,1260,980,620],
    heatCount: 55,
    coords: [[37.61031,-122.455816],[37.61487,-122.459476],[37.618683,-122.463613],[37.62708,-122.468514],[37.62911,-122.469583],[37.633651,-122.473188],[37.628779,-122.468243],[37.618338,-122.462019]],
    notes: { lighting:"Fully exposed; no lighting after daylight", waterRestrooms:"No reliable water or facilities on ridge", bestTime:"Cool, dry morning", beginnerTip:"Carry a backup tube and turn back before fatigue" }
  },
  {
    id: "lands-end",
    name: "Lands End Coastal Loop",
    activity: "Run",
    difficulty: "Moderate",
    distanceMi: 1.9,
    elevationFt: 538,
    estTime: "35–50 min",
    surface: "Mixed",
    elevationProfile: [45,82,136,208,274,330,401,470,538,422,310,175],
    heatCount: 74,
    coords: [[37.779153,-122.502406],[37.781291,-122.500963],[37.782307,-122.497497],[37.780779,-122.494474],[37.77839,-122.493227],[37.77708,-122.49743],[37.779153,-122.502406]],
    notes: { lighting:"Unlit trails; finish before dusk", waterRestrooms:"Facilities near the Lands End trailhead", bestTime:"Clear morning or late afternoon", beginnerTip:"Expect stairs, uneven footing, and exposed coastal sections" }
  },
  {
    id: "berkeley-bay-trail",
    name: "Berkeley Marina Bay Trail",
    activity: "Road",
    difficulty: "Easy",
    distanceMi: 6.5,
    elevationFt: 55,
    estTime: "30–45 min",
    surface: "Paved",
    elevationProfile: [8,12,15,20,19,17,14,16,22,18,12,9],
    heatCount: 63,
    coords: [[37.863515,-122.317563],[37.868006,-122.313704],[37.869108,-122.305091],[37.867213,-122.298173],[37.862082,-122.294027],[37.85801,-122.300941],[37.859809,-122.315632],[37.863515,-122.317563]],
    notes: { lighting:"Limited after sunset; use lights in low visibility", waterRestrooms:"Facilities near the marina; check opening hours", bestTime:"Morning before afternoon winds", beginnerTip:"Flat, shared path; watch for pedestrians and wind gusts" }
  },
  {
    id: "redwood-regional",
    name: "Redwood Regional Park Loop",
    activity: "MTB",
    difficulty: "Moderate",
    distanceMi: 12.7,
    elevationFt: 920,
    estTime: "60–90 min",
    surface: "Singletrack",
    elevationProfile: [300,340,420,515,610,720,810,920,850,710,550,390],
    heatCount: 57,
    coords: [[37.803014,-122.144962],[37.80769,-122.139827],[37.813038,-122.12613],[37.821865,-122.135386],[37.814273,-122.144116],[37.807505,-122.148948],[37.803014,-122.144962]],
    notes: { lighting:"No trail lighting; plan to finish in daylight", waterRestrooms:"Facilities at the main staging areas", bestTime:"Dry morning", beginnerTip:"Check trail conditions and yield to hikers and equestrians" }
  },
  {
    id: "sawyer-camp",
    name: "Sawyer Camp Trail",
    activity: "Run",
    difficulty: "Easy",
    distanceMi: 6.7,
    elevationFt: 180,
    estTime: "55–75 min",
    surface: "Paved",
    elevationProfile: [20,32,48,66,82,96,115,132,150,164,172,180],
    heatCount: 71,
    coords: [[37.538803,-122.309876],[37.546024,-122.319008],[37.553176,-122.326775],[37.560178,-122.334599],[37.566881,-122.342565],[37.574064,-122.350824],[37.581016,-122.358982],[37.587874,-122.366786]],
    notes: { lighting:"No lighting; finish before dusk", waterRestrooms:"Facilities near the trail entrances", bestTime:"Morning before the trail gets busy", beginnerTip:"Mostly flat and paved; share the trail and watch for cyclists" }
  },
  {
    id: "lake-merritt",
    name: "Lake Merritt Shoreline Loop",
    activity: "Run",
    difficulty: "Easy",
    distanceMi: 4.3,
    elevationFt: 35,
    estTime: "30–45 min",
    surface: "Paved",
    elevationProfile: [10,12,16,19,21,24,28,30,35,28,20,12],
    heatCount: 84,
    coords: [[37.80014,-122.256784],[37.80494,-122.264038],[37.80998,-122.262911],[37.812023,-122.255201],[37.808915,-122.24719],[37.804116,-122.244164],[37.80015,-122.248783],[37.80014,-122.256784]],
    notes: { lighting:"Well-lit around much of the lake; stay aware after dark", waterRestrooms:"Public facilities near the parks and boathouse", bestTime:"Morning or early evening", beginnerTip:"Flat loop with frequent crossings; watch for pedestrians" }
  },
  {
    id: "marin-headlands",
    name: "Marin Headlands Coastal Ride",
    activity: "Road",
    difficulty: "Hard",
    distanceMi: 22.6,
    elevationFt: 1680,
    estTime: "75–115 min",
    surface: "Paved",
    elevationProfile: [20,110,260,430,620,810,1040,1280,1510,1680,1320,760],
    heatCount: 66,
    coords: [[37.832014,-122.477863],[37.840293,-122.489198],[37.843844,-122.507622],[37.848423,-122.525543],[37.850177,-122.53927],[37.844827,-122.550031],[37.835486,-122.531272],[37.832029,-122.514916]],
    notes: { lighting:"No trail lighting; use lights in low visibility", waterRestrooms:"Facilities are limited; carry water", bestTime:"Clear daylight with low wind", beginnerTip:"Steep exposed climbs and descents; expect wind and narrow shoulders" }
  },
  {
    id: "briones",
    name: "Briones Regional Park MTB",
    activity: "MTB",
    difficulty: "Hard",
    distanceMi: 8.7,
    elevationFt: 1480,
    estTime: "80–120 min",
    surface: "Mixed",
    elevationProfile: [420,510,640,780,930,1090,1260,1410,1480,1320,980,610],
    heatCount: 49,
    coords: [[37.930456,-122.144642],[37.937933,-122.137911],[37.945969,-122.132968],[37.951841,-122.141221],[37.947295,-122.153331],[37.940893,-122.158661],[37.933541,-122.153576],[37.930456,-122.144642]],
    notes: { lighting:"No trail lighting; plan to finish in daylight", waterRestrooms:"Facilities at main staging areas; limited on trails", bestTime:"Cool, dry morning", beginnerTip:"Open hills offer little shade; check trail closures before riding" }
  }
];

const additionalRoutes = [
  { id: "turlock-donnelly-park-run", name: "Donnelly Park Perimeter Run", activity: "Run", difficulty: "Easy", distanceMi: 1.0, elevationFt: 30, surface: "Mixed", heatCount: 0, region: "Turlock", coords: [[37.510843,-120.8580163],[37.507895,-120.8532836],[37.5074254,-120.8531998],[37.5074546,-120.8556712],[37.510843,-120.8580163]] },
  { id: "turlock-parks-campus-road-loop", name: "Turlock Parks and Campus Road Loop", activity: "Road", difficulty: "Moderate", distanceMi: 7.4, elevationFt: 140, surface: "Paved", heatCount: 0, region: "Turlock", coords: [[37.509243,-120.855655],[37.525583,-120.855778],[37.517308,-120.884473],[37.509243,-120.855655]] },
  { id: "modesto-virginia-corridor-run", name: "Virginia Corridor Trail Run", activity: "Run", difficulty: "Moderate", distanceMi: 7.8, elevationFt: 80, surface: "Mixed", heatCount: 0, region: "Modesto", coords: [[37.6480743,-121.0071367],[37.674708,-121.0032765],[37.699319,-121.0036381],[37.674708,-121.0032765],[37.6480743,-121.0071367]] },
  { id: "modesto-virginia-corridor-bike-ride", name: "Virginia Corridor Bike Path Ride", activity: "Road", difficulty: "Moderate", distanceMi: 9.1, elevationFt: 120, surface: "Mixed", heatCount: 0, region: "Modesto", coords: [[37.6480743,-121.0071367],[37.674708,-121.0032765],[37.699319,-121.0036381],[37.674708,-121.0032765],[37.6480743,-121.0071367]] },
  { id: "merced-applegate-bear-creek-run", name: "Applegate and Bear Creek Park Run", activity: "Run", difficulty: "Easy", distanceMi: 1.9, elevationFt: 30, surface: "Paved", heatCount: 0, region: "Merced", coords: [[37.312429,-120.482891],[37.3111593,-120.4712586],[37.3097424,-120.4697428],[37.3125874,-120.4760617],[37.312429,-120.482891]] },
  { id: "merced-parklands-road-loop", name: "Merced Parks Road Loop", activity: "Road", difficulty: "Easy", distanceMi: 2.9, elevationFt: 50, surface: "Paved", heatCount: 0, region: "Merced", coords: [[37.312429,-120.482891],[37.311078,-120.47218],[37.306562,-120.484069],[37.312429,-120.482891]] },
  { id: "bakersfield-kern-parkway-run", name: "Kern River Parkway Trail Run", activity: "Run", difficulty: "Moderate", distanceMi: 9.2, elevationFt: 120, surface: "Paved", heatCount: 0, region: "Bakersfield", coords: [[35.3958873,-119.0287424],[35.3631871,-119.0901019],[35.3958873,-119.0287424]] },
  { id: "bakersfield-kern-parkway-bike", name: "Kern River Parkway Bike Path Ride", activity: "Road", difficulty: "Moderate", distanceMi: 12.5, elevationFt: 150, surface: "Paved", heatCount: 0, region: "Bakersfield", coords: [[35.4020361,-119.0064861],[35.3958873,-119.0287424],[35.3631871,-119.0901019],[35.3958873,-119.0287424],[35.4020361,-119.0064861]] },
  { id: "presidio-coastal-loop", name: "Presidio Coastal Loop", activity: "Run", difficulty: "Moderate", distanceMi: 3.1, elevationFt: 200, surface: "Mixed", heatCount: 67, coords: [[37.803845,-122.46505],[37.800902,-122.477887],[37.798527,-122.470874],[37.803021,-122.461996],[37.803845,-122.46505]] },
  { id: "lake-merced-loop", name: "Lake Merced Loop", activity: "Run", difficulty: "Easy", distanceMi: 5.1, elevationFt: 65, surface: "Paved", heatCount: 74, coords: [[37.73101,-122.503694],[37.723396,-122.502496],[37.722026,-122.487871],[37.731011,-122.484548],[37.736996,-122.495604],[37.73101,-122.503694]] },
  { id: "ocean-beach-promenade", name: "Ocean Beach Promenade", activity: "Run", difficulty: "Easy", distanceMi: 2.7, elevationFt: 60, surface: "Paved", heatCount: 72, coords: [[37.759087,-122.509946],[37.763972,-122.509945],[37.770112,-122.509931],[37.774999,-122.508027],[37.759087,-122.509946]] },
  { id: "panhandle-ocean-run", name: "Panhandle to Ocean Beach", activity: "Run", difficulty: "Moderate", distanceMi: 4.1, elevationFt: 150, surface: "Paved", heatCount: 58, coords: [[37.769035,-122.45072],[37.768878,-122.464953],[37.768988,-122.480475],[37.768211,-122.495497],[37.767997,-122.509994]] },
  { id: "tiburon-shoreline-loop", name: "Tiburon Shoreline Loop", activity: "Run", difficulty: "Moderate", distanceMi: 8.1, elevationFt: 450, surface: "Mixed", heatCount: 49, coords: [[37.873072,-122.457032],[37.883004,-122.459988],[37.892068,-122.45713],[37.896076,-122.462063],[37.873072,-122.457032]] },
  { id: "point-pinole-shoreline-loop", name: "Point Pinole Shoreline Loop", activity: "Run", difficulty: "Easy", distanceMi: 2.9, elevationFt: 120, surface: "Mixed", heatCount: 54, coords: [[37.997146,-122.363665],[38.004914,-122.359051],[38.011932,-122.366529],[38.00767,-122.367921],[37.997146,-122.363665]] },
  { id: "palo-alto-baylands-loop", name: "Palo Alto Baylands Loop", activity: "Run", difficulty: "Easy", distanceMi: 5.3, elevationFt: 80, surface: "Paved", heatCount: 63, coords: [[37.444269,-122.105297],[37.452977,-122.096093],[37.455107,-122.110936],[37.441871,-122.113192],[37.444269,-122.105297]] },
  { id: "alameda-shoreline-loop", name: "Alameda Shoreline Loop", activity: "Run", difficulty: "Easy", distanceMi: 4.2, elevationFt: 80, surface: "Paved", heatCount: 52, coords: [[37.785014,-122.282001],[37.775698,-122.283181],[37.768566,-122.276838],[37.772183,-122.266993],[37.785014,-122.282001]] },
  { id: "coyote-hills-loop", name: "Coyote Hills Loop", activity: "Run", difficulty: "Moderate", distanceMi: 4.9, elevationFt: 600, surface: "Mixed", heatCount: 57, coords: [[37.546418,-122.102998],[37.550358,-122.08721],[37.560152,-122.093845],[37.559256,-122.099384],[37.546418,-122.102998]] },
  { id: "san-mateo-bay-trail-loop", name: "San Mateo Bay Trail Loop", activity: "Run", difficulty: "Easy", distanceMi: 5.4, elevationFt: 55, surface: "Paved", heatCount: 61, coords: [[37.578894,-122.323147],[37.591274,-122.315371],[37.591421,-122.31535],[37.575851,-122.300439],[37.578894,-122.323147]] },
  { id: "conzelman-marina-ride", name: "Marina Green–Conzelman Ride", activity: "Road", difficulty: "Hard", distanceMi: 10.7, elevationFt: 1050, surface: "Paved", heatCount: 66, coords: [[37.803863,-122.464956],[37.806923,-122.477034],[37.831007,-122.484073],[37.837689,-122.495612],[37.842937,-122.509961],[37.832014,-122.477863]] },
  { id: "mount-tam-east-peak-climb", name: "Mount Tam East Peak Climb", activity: "Road", difficulty: "Hard", distanceMi: 5.9, elevationFt: 1800, surface: "Paved", heatCount: 62, coords: [[37.907381,-122.575019],[37.91082,-122.594035],[37.922372,-122.598785],[37.922686,-122.596006]] },
  { id: "alpine-dam-loop", name: "Alpine Dam Loop", activity: "Road", difficulty: "Hard", distanceMi: 40.7, elevationFt: 2200, surface: "Paved", heatCount: 60, coords: [[37.893758,-122.584312],[37.939226,-122.638241],[37.967396,-122.631555],[37.973292,-122.600196],[37.893758,-122.584312]] },
  { id: "three-bears-loop", name: "Three Bears Road Loop", activity: "Road", difficulty: "Hard", distanceMi: 35, elevationFt: 2800, surface: "Paved", heatCount: 65, coords: [[37.906408,-122.269029],[37.933826,-122.281436],[37.947656,-122.23903],[37.935823,-122.205175],[37.906408,-122.269029]] },
  { id: "grizzly-peak-loop", name: "Grizzly Peak Loop", activity: "Road", difficulty: "Hard", distanceMi: 12.6, elevationFt: 2300, surface: "Paved", heatCount: 58, coords: [[37.87262,-122.242829],[37.884855,-122.220454],[37.899072,-122.231743],[37.904821,-122.246206],[37.87262,-122.242829]] },
  { id: "canada-road-climb", name: "Cañada Road Climb", activity: "Road", difficulty: "Moderate", distanceMi: 8, elevationFt: 650, surface: "Paved", heatCount: 47, coords: [[37.430033,-122.260438],[37.410577,-122.260026],[37.390241,-122.261503],[37.374046,-122.252412]] },
  { id: "crystal-springs-reservoir-ride", name: "Crystal Springs Reservoir Ride", activity: "Road", difficulty: "Moderate", distanceMi: 13.2, elevationFt: 800, surface: "Paved", heatCount: 57, coords: [[37.53304,-122.335954],[37.552108,-122.33487],[37.574801,-122.352877],[37.58512,-122.367889],[37.53304,-122.335954]] },
  { id: "redwood-road-climb", name: "Redwood Road Climb", activity: "Road", difficulty: "Hard", distanceMi: 16.1, elevationFt: 1600, surface: "Paved", heatCount: 53, coords: [[37.799963,-122.164003],[37.81856,-122.158683],[37.835471,-122.144349],[37.844876,-122.140158]] },
  { id: "san-bruno-mountain-loop", name: "San Bruno Mountain Loop", activity: "Road", difficulty: "Hard", distanceMi: 11.7, elevationFt: 1300, surface: "Paved", heatCount: 45, coords: [[37.687365,-122.434943],[37.699047,-122.421021],[37.711096,-122.415342],[37.703881,-122.435],[37.687365,-122.434943]] },
  { id: "novato-paradise-valley-loop", name: "Novato Paradise Valley Loop", activity: "Road", difficulty: "Moderate", distanceMi: 9.6, elevationFt: 800, surface: "Paved", heatCount: 44, coords: [[38.089542,-122.560608],[38.100039,-122.559922],[38.104852,-122.59983],[38.080483,-122.579935],[38.089542,-122.560608]] },
  { id: "china-camp-bay-view", name: "China Camp Bay View MTB", activity: "MTB", difficulty: "Moderate", distanceMi: 4.9, elevationFt: 800, surface: "Mixed", heatCount: 59, coords: [[38.005337,-122.497204],[38.00748,-122.482621],[38.006325,-122.475229],[38.004235,-122.477652],[38.005337,-122.497204]] },
  { id: "tamarancho-endor-loop", name: "Tamarancho Endor Loop", activity: "MTB", difficulty: "Hard", distanceMi: 7.2, elevationFt: 1100, surface: "Singletrack", heatCount: 56, coords: [[37.895174,-122.587505],[37.898501,-122.59487],[37.909264,-122.589432],[37.891549,-122.579443],[37.895174,-122.587505]] },
  { id: "joaquin-miller-redwoods", name: "Joaquin Miller Redwoods Loop", activity: "MTB", difficulty: "Hard", distanceMi: 7.8, elevationFt: 1000, surface: "Singletrack", heatCount: 64, coords: [[37.813013,-122.18699],[37.818671,-122.178647],[37.824922,-122.184059],[37.810872,-122.195039],[37.813013,-122.18699]] },
  { id: "tilden-wildcat-loop", name: "Tilden–Wildcat Mixed-Surface Road Loop", activity: "Road", difficulty: "Hard", distanceMi: 17.5, elevationFt: 1400, surface: "Paved", heatCount: 51, coords: [[37.899127,-122.243964],[37.90596,-122.24016],[37.911224,-122.251669],[37.901969,-122.263223],[37.899127,-122.243964]] },
  { id: "crockett-hills-loop", name: "Crockett to Carquinez Bridge Road Ride", activity: "Road", difficulty: "Hard", distanceMi: 14.4, elevationFt: 1700, surface: "Paved", heatCount: 43, coords: [[38.054825,-122.2239],[38.066247,-122.215469],[38.066949,-122.230122],[38.057394,-122.239966],[38.054825,-122.2239]] },
  { id: "pleasanton-ridge-loop", name: "Pleasanton Foothills Road Loop", activity: "Road", difficulty: "Hard", distanceMi: 8.9, elevationFt: 1200, surface: "Paved", heatCount: 49, coords: [[37.663443,-121.894018],[37.676002,-121.880457],[37.689075,-121.897999],[37.675122,-121.914096],[37.663443,-121.894018]] },
  { id: "fremont-older-loop", name: "Stevens Creek Foothills Road Loop", activity: "Road", difficulty: "Hard", distanceMi: 18.5, elevationFt: 1400, surface: "Paved", heatCount: 50, coords: [[37.296941,-122.102039],[37.30414,-122.092588],[37.315234,-122.093985],[37.307941,-122.090348],[37.296941,-122.102039]] },
  { id: "arastradero-preserve-loop", name: "Arastradero Preserve MTB Loop", activity: "MTB", difficulty: "Moderate", distanceMi: 8.8, elevationFt: 700, surface: "Mixed", heatCount: 48, coords: [[37.384851,-122.195981],[37.394184,-122.188064],[37.398214,-122.181436],[37.389681,-122.174055],[37.384851,-122.195981]] },
  { id: "el-corte-madera-loop", name: "Skyline and Tunitas Creek Road Loop", activity: "Road", difficulty: "Hard", distanceMi: 7.7, elevationFt: 1500, surface: "Paved", heatCount: 55, coords: [[37.406111,-122.304449],[37.426571,-122.299096],[37.43134,-122.299319],[37.425095,-122.318521],[37.406111,-122.304449]] },
  { id: "waterdog-lake-loop", name: "Waterdog Lake MTB Loop", activity: "MTB", difficulty: "Moderate", distanceMi: 9.9, elevationFt: 900, surface: "Mixed", heatCount: 46, coords: [[37.49271,-122.296373],[37.500086,-122.300639],[37.505026,-122.312072],[37.493523,-122.310805],[37.49271,-122.296373]] },
  { id: "lake-chabot-run-loop", name: "Lake Chabot Trail Loop", activity: "Run", difficulty: "Moderate", distanceMi: 6.8, elevationFt: 500, surface: "Mixed", heatCount: 56, coords: [[37.719335,-122.114448],[37.714267,-122.101851],[37.70386,-122.103352],[37.698634,-122.118062],[37.709901,-122.126747],[37.719335,-122.114448]] },
  { id: "point-isabel-bay-trail", name: "Point Isabel Bay Trail Run", activity: "Run", difficulty: "Easy", distanceMi: 3.4, elevationFt: 50, surface: "Paved", heatCount: 64, coords: [[37.898969,-122.321973],[37.904393,-122.320159],[37.905992,-122.308994],[37.898997,-122.308915],[37.898969,-122.321973]] },
  { id: "bair-island-bay-trail", name: "Bair Island Bay Trail Loop", activity: "Run", difficulty: "Easy", distanceMi: 4, elevationFt: 30, surface: "Paved", heatCount: 47, coords: [[37.573618,-122.262381],[37.568194,-122.256826],[37.560154,-122.253024],[37.553047,-122.257033],[37.560011,-122.26699],[37.573618,-122.262381]] },
  { id: "sausalito-waterfront-loop", name: "Sausalito Waterfront Loop", activity: "Run", difficulty: "Moderate", distanceMi: 5.8, elevationFt: 250, surface: "Paved", heatCount: 59, coords: [[37.859011,-122.485051],[37.852014,-122.48],[37.845588,-122.483161],[37.84779,-122.492049],[37.859011,-122.485051]] },
  { id: "sawyer-camp-trail-ride", name: "Sawyer Camp Trail Ride", activity: "Road", difficulty: "Easy", distanceMi: 6.2, elevationFt: 50, surface: "Paved", heatCount: 53, coords: [[37.538803,-122.309876],[37.553176,-122.326775],[37.566881,-122.342565],[37.581056,-122.358931],[37.587874,-122.366786]] },
  { id: "alameda-shoreline-ride", name: "Alameda Shoreline Ride", activity: "Road", difficulty: "Easy", distanceMi: 5.5, elevationFt: 80, surface: "Paved", heatCount: 51, coords: [[37.785079,-122.282006],[37.775698,-122.283181],[37.768566,-122.276838],[37.772183,-122.266993],[37.785079,-122.282006]] },
  { id: "great-highway-ride", name: "Great Highway Ride", activity: "Road", difficulty: "Easy", distanceMi: 4, elevationFt: 40, surface: "Paved", heatCount: 69, coords: [[37.769039,-122.510132],[37.768856,-122.495744],[37.769284,-122.482178],[37.770001,-122.468999]] },
  { id: "mount-diablo-north-gate", name: "Mount Diablo North Gate Climb", activity: "Road", difficulty: "Hard", distanceMi: 4.9, elevationFt: 1300, surface: "Paved", heatCount: 46, coords: [[37.922121,-121.941442],[37.914385,-121.930498],[37.905004,-121.924984],[37.894871,-121.923201]] },
  { id: "lake-chabot-redwoods-mtb", name: "Lake Chabot Foothill Road Loop", activity: "Road", difficulty: "Hard", distanceMi: 7.8, elevationFt: 800, surface: "Paved", heatCount: 53, coords: [[37.719335,-122.114448],[37.714267,-122.101851],[37.70386,-122.103352],[37.698634,-122.118062],[37.709901,-122.126747],[37.719335,-122.114448]] },
  { id: "briones-regional-mtb", name: "Briones Regional MTB Loop", activity: "MTB", difficulty: "Hard", distanceMi: 6.3, elevationFt: 900, surface: "Mixed", heatCount: 44, coords: [[37.935702,-122.149908],[37.943595,-122.135802],[37.950894,-122.140062],[37.949114,-122.154818],[37.935702,-122.149908]] },
  { id: "san-bruno-mountain-mtb", name: "San Bruno Mountain Road Loop", activity: "Road", difficulty: "Hard", distanceMi: 7.9, elevationFt: 1000, surface: "Paved", heatCount: 42, coords: [[37.70274,-122.433349],[37.709803,-122.424246],[37.71706,-122.419087],[37.71099,-122.438005],[37.70274,-122.433349]] },
  { id: "pacifica-pedro-mountain-mtb", name: "Pacifica and Pedro Mountain Road Ride", activity: "Road", difficulty: "Moderate", distanceMi: 6, elevationFt: 700, surface: "Paved", heatCount: 48, coords: [[37.589871,-122.505509],[37.594041,-122.499061],[37.600677,-122.496448],[37.605867,-122.492891],[37.589871,-122.505509]] },
  { id: "american-river-parkway-run", name: "American River Parkway Long Run", activity: "Run", difficulty: "Moderate", distanceMi: 6.6, elevationFt: 180, surface: "Paved", heatCount: 62, coords: [[38.590,-121.502],[38.584,-121.485],[38.579,-121.463],[38.577,-121.444],[38.580,-121.428]] },
  { id: "mission-bay-long-run", name: "San Diego Mission Bay Long Run", activity: "Run", difficulty: "Hard", distanceMi: 12.3, elevationFt: 120, surface: "Paved", heatCount: 67, coords: [[32.765,-117.236],[32.773,-117.224],[32.784,-117.211],[32.775,-117.203],[32.765,-117.212],[32.765,-117.236]] },
  { id: "santa-cruz-west-cliff-run", name: "Santa Cruz West Cliff Run", activity: "Run", difficulty: "Moderate", distanceMi: 4.9, elevationFt: 180, surface: "Paved", heatCount: 60, coords: [[36.951292,-122.026057],[36.95792,-122.040132],[36.961935,-122.054988],[36.956104,-122.05764],[36.951292,-122.026057]] },
  { id: "lake-tahoe-grand-loop", name: "Lake Tahoe Grand Road Loop", activity: "Road", difficulty: "Hard", distanceMi: 78.6, elevationFt: 4500, surface: "Paved", heatCount: 72, coords: [[39.167,-120.144],[39.237,-120.026],[39.249,-119.953],[39.104,-119.955],[38.957,-119.950],[38.954,-120.108],[39.167,-120.144]] },
  { id: "tahoe-truckee-road-ride", name: "Tahoe City to Truckee Road Ride", activity: "Road", difficulty: "Hard", distanceMi: 32.7, elevationFt: 2200, surface: "Paved", heatCount: 56, coords: [[39.167,-120.144],[39.218,-120.138],[39.246,-120.103],[39.327,-120.185],[39.327,-120.210]] },
  { id: "sacramento-folsom-road-ride", name: "Sacramento to Folsom Lake Ride", activity: "Road", difficulty: "Hard", distanceMi: 30.6, elevationFt: 1300, surface: "Paved", heatCount: 65, coords: [[38.590,-121.502],[38.584,-121.485],[38.579,-121.463],[38.577,-121.444],[38.580,-121.428],[38.585,-121.401],[38.603,-121.370],[38.637,-121.270],[38.678,-121.176]] },
  { id: "san-diego-coast-ride", name: "San Diego North Coast Road Ride", activity: "Road", difficulty: "Moderate", distanceMi: 12.6, elevationFt: 500, surface: "Paved", heatCount: 62, coords: [[32.850,-117.272],[32.827,-117.276],[32.797,-117.258],[32.773,-117.252],[32.753,-117.250]] },
  { id: "sacramento-river-long-ride", name: "Sacramento American River Long Ride", activity: "Road", difficulty: "Hard", distanceMi: 17.3, elevationFt: 450, surface: "Paved", heatCount: 59, coords: [[38.590,-121.502],[38.584,-121.485],[38.579,-121.463],[38.577,-121.444],[38.580,-121.428],[38.585,-121.401],[38.603,-121.370],[38.630,-121.330]] },
  { id: "mission-trails-mtb", name: "San Diego Mission Trails MTB Loop", activity: "MTB", difficulty: "Hard", distanceMi: 15.5, elevationFt: 1600, surface: "Mixed", heatCount: 58, coords: [[32.819,-117.071],[32.834,-117.063],[32.846,-117.052],[32.835,-117.036],[32.819,-117.071]] },
  { id: "santa-cruz-demo-mtb", name: "Santa Cruz Demo Forest MTB Loop", activity: "MTB", difficulty: "Hard", distanceMi: 32.2, elevationFt: 3600, surface: "Singletrack", heatCount: 69, coords: [[37.070152,-122.167342],[37.082796,-122.147095],[37.09556,-122.131902],[37.082507,-122.114958],[37.070152,-122.167342]] },
  { id: "tahoe-truckee-mtb", name: "Truckee East Perimeter Road Loop", activity: "Road", difficulty: "Hard", distanceMi: 13.6, elevationFt: 2000, surface: "Paved", heatCount: 55, coords: [[39.327,-120.210],[39.338,-120.196],[39.348,-120.180],[39.338,-120.160],[39.327,-120.210]] },
  { id: "sacramento-tahoe-century", name: "Sacramento to Lake Tahoe Century", activity: "Road", difficulty: "Hard", distanceMi: 124.5, elevationFt: 7200, surface: "Paved", heatCount: 70, coords: [[38.590,-121.502],[38.729,-120.798],[38.751,-120.567],[38.939,-119.977]] },
  { id: "sacramento-nevada-city-climb", name: "Sacramento to Nevada City Foothill Climb", activity: "Road", difficulty: "Hard", distanceMi: 81.1, elevationFt: 6500, surface: "Paved", heatCount: 58, coords: [[38.590,-121.502],[38.680,-121.177],[38.900,-121.075],[39.262,-121.017]] },
  { id: "tahoe-basin-rim-mtb-epic", name: "Tahoe North Shore Road Ride", activity: "Road", difficulty: "Hard", distanceMi: 29.6, elevationFt: 2000, surface: "Paved", heatCount: 63, coords: [[39.167,-120.144],[39.237,-120.026],[39.249,-119.953],[39.104,-119.955]] },
  { id: "santa-cruz-demo-mtb-epic", name: "Santa Cruz Mountains Demo MTB Epic", activity: "MTB", difficulty: "Hard", distanceMi: 21.3, elevationFt: 2800, surface: "Singletrack", heatCount: 61, coords: [[37.070152,-122.167342],[37.082796,-122.147095],[37.09556,-122.131902],[37.110011,-122.109997],[37.125327,-122.099694]] },
  { id: "sand-hill-alpine-portola-loop", name: "Sand Hill–Alpine–Portola Loop", activity: "Road", difficulty: "Moderate", distanceMi: 11.6, elevationFt: 900, surface: "Paved", heatCount: 0, coords: [[37.421296,-122.211358],[37.376486,-122.222989],[37.392817,-122.190771],[37.421296,-122.211358]] },
  { id: "old-la-honda-climb", name: "Old La Honda Road Climb", activity: "Road", difficulty: "Hard", distanceMi: 8, elevationFt: 1300, surface: "Paved", heatCount: 77, coords: [[37.363975,-122.202886],[37.400956,-122.280236]] },
  { id: "pescadero-coastal-classic", name: "Pescadero Coastal Classic", activity: "Road", difficulty: "Hard", distanceMi: 62.3, elevationFt: 5200, surface: "Paved", heatCount: 73, coords: [[37.430011,-122.258964],[37.40383,-122.33302],[37.32462,-122.395081],[37.255018,-122.383203],[37.275243,-122.302281],[37.364357,-122.20275],[37.430011,-122.258964]] },
  { id: "santa-monica-venice-run", name: "Santa Monica to Venice Waterfront Run", activity: "Run", difficulty: "Moderate", distanceMi: 5.1, elevationFt: 50, surface: "Paved", heatCount: 71, coords: [[34.0095,-118.4973],[33.9850,-118.4690],[34.0095,-118.4973]] },
  { id: "monterey-coastal-trail-run", name: "Monterey Bay Coastal Trail Run", activity: "Run", difficulty: "Moderate", distanceMi: 4.8, elevationFt: 130, surface: "Paved", heatCount: 58, coords: [[36.605276,-121.892585],[36.626082,-121.916062],[36.605276,-121.892585]] },
  { id: "napa-river-trail-run", name: "Napa River Trail Run", activity: "Run", difficulty: "Easy", distanceMi: 3.8, elevationFt: 35, surface: "Paved", heatCount: 52, coords: [[38.303008,-122.284952],[38.278,-122.2809],[38.303008,-122.284952]] },
  { id: "huntington-newport-coastal-run", name: "Huntington Beach to Newport Coastal Run", activity: "Run", difficulty: "Hard", distanceMi: 11.2, elevationFt: 80, surface: "Paved", heatCount: 65, coords: [[33.6550,-118.0030],[33.6070,-117.9290],[33.6550,-118.0030]] },
  { id: "folsom-prairie-run", name: "Folsom Dam to Prairie City Run", activity: "Run", difficulty: "Moderate", distanceMi: 8.0, elevationFt: 100, surface: "Mixed", heatCount: 55, coords: [[38.6370,-121.2130],[38.6410,-121.1570],[38.6370,-121.2130]] },
  { id: "truckee-town-run", name: "Truckee Town Streets Run", activity: "Run", difficulty: "Moderate", distanceMi: 4.4, elevationFt: 100, surface: "Paved", heatCount: 45, coords: [[39.3270,-120.2100],[39.3340,-120.1800],[39.3270,-120.2100]] },
  { id: "san-diego-harborfront-run", name: "San Diego Harborfront Run", activity: "Run", difficulty: "Easy", distanceMi: 3.3, elevationFt: 30, surface: "Paved", heatCount: 66, coords: [[32.7070,-117.1730],[32.7230,-117.1720],[32.7070,-117.1730]] },
  { id: "ventura-waterfront-run", name: "Ventura Harbor and Waterfront Run", activity: "Run", difficulty: "Easy", distanceMi: 3.1, elevationFt: 60, surface: "Paved", heatCount: 51, coords: [[34.2780,-119.3020],[34.2730,-119.2790],[34.2780,-119.3020]] },
  { id: "woodward-park-run-loop", name: "Woodward Park and Clovis Trail Loop Run", activity: "Run", difficulty: "Moderate", distanceMi: 4.3, elevationFt: 120, surface: "Mixed", heatCount: 46, coords: [[36.8580,-119.7850],[36.8610,-119.7740],[36.8510,-119.7650],[36.8520,-119.7890],[36.8580,-119.7850]] },
  { id: "newport-back-bay-run", name: "Newport Back Bay Run", activity: "Run", difficulty: "Hard", distanceMi: 9.2, elevationFt: 250, surface: "Mixed", heatCount: 58, coords: [[33.616853,-117.897063],[33.651903,-117.879294],[33.616853,-117.897063]] },
  { id: "gibraltar-road-climb", name: "Gibraltar Road Climb", activity: "Road", difficulty: "Hard", distanceMi: 10.7, elevationFt: 1800, surface: "Paved", heatCount: 63, coords: [[34.4200,-119.7020],[34.4940,-119.6940]] },
  { id: "mount-diablo-south-gate-climb", name: "Mount Diablo South Gate Climb", activity: "Road", difficulty: "Hard", distanceMi: 14.1, elevationFt: 2300, surface: "Paved", heatCount: 60, coords: [[37.84201,-121.984091],[37.881646,-121.914575]] },
  { id: "silverado-trail-ride", name: "Silverado Trail Ride", activity: "Road", difficulty: "Moderate", distanceMi: 8.7, elevationFt: 300, surface: "Paved", heatCount: 54, coords: [[38.5058402,-122.4391075],[38.5834547,-122.5662771]] },
  { id: "santiago-canyon-road-loop", name: "Santiago Canyon Road Loop", activity: "Road", difficulty: "Hard", distanceMi: 21.2, elevationFt: 1500, surface: "Paved", heatCount: 57, coords: [[33.7890,-117.7700],[33.7770,-117.7040],[33.7420,-117.6820],[33.7890,-117.7700]] },
  { id: "bonny-doon-road-climb", name: "Santa Cruz to Bonny Doon Road Climb", activity: "Road", difficulty: "Hard", distanceMi: 14.1, elevationFt: 1800, surface: "Paved", heatCount: 49, coords: [[36.973977,-122.026123],[37.040003,-122.153986]] },
  { id: "big-bear-lake-road-loop", name: "Big Bear Valley Road Cycling Loop", activity: "Road", difficulty: "Moderate", distanceMi: 16.8, elevationFt: 900, surface: "Paved", heatCount: 56, coords: [[34.2430,-116.9110],[34.2670,-116.8840],[34.2540,-116.8460],[34.2300,-116.8610],[34.2430,-116.9110]] },
  { id: "sonoma-valley-road-ride", name: "Sonoma Valley Road Ride", activity: "Road", difficulty: "Moderate", distanceMi: 9.8, elevationFt: 600, surface: "Paved", heatCount: 53, coords: [[38.291002,-122.458017],[38.329871,-122.508974],[38.291002,-122.458017]] },
  { id: "mount-hamilton-climb", name: "San Jose to Mount Hamilton Climb", activity: "Road", difficulty: "Hard", distanceMi: 24, elevationFt: 4000, surface: "Paved", heatCount: 68, coords: [[37.338256,-121.886194],[37.34128,-121.642281]] },
  { id: "big-sur-coastal-road-ride", name: "Big Sur Highway 1 Coastal Ride", activity: "Road", difficulty: "Hard", distanceMi: 25.5, elevationFt: 1700, surface: "Paved", heatCount: 70, coords: [[36.5550,-121.9230],[36.2700,-121.8080]] },
  { id: "malibu-pacific-coast-ride", name: "Malibu Pacific Coast Highway Ride", activity: "Road", difficulty: "Hard", distanceMi: 22.9, elevationFt: 1100, surface: "Paved", heatCount: 67, coords: [[34.0090,-118.4970],[34.0240,-118.8040]] },
  { id: "angeles-crest-climb", name: "Pasadena to Mount Wilson via Angeles Crest", activity: "Road", difficulty: "Hard", distanceMi: 25.9, elevationFt: 4500, surface: "Paved", heatCount: 61, coords: [[34.1470,-118.1440],[34.2240,-118.0640]] },
  { id: "palomar-south-grade-climb", name: "Palomar Mountain South Grade Climb", activity: "Road", difficulty: "Hard", distanceMi: 17.2, elevationFt: 4000, surface: "Paved", heatCount: 64, coords: [[33.2900,-116.9750],[33.3410,-116.9130]] },
  { id: "torrey-pines-coastal-ride", name: "Torrey Pines Coastal Ride", activity: "Road", difficulty: "Moderate", distanceMi: 9.5, elevationFt: 450, surface: "Paved", heatCount: 58, coords: [[32.924757,-117.254946],[33.018015,-117.281959]] },
  { id: "fort-ord-mtb-loop", name: "Fort Ord MTB Trails Loop", activity: "MTB", difficulty: "Moderate", distanceMi: 6.2, elevationFt: 500, surface: "Mixed", heatCount: 59, coords: [[36.62257,-121.773651],[36.634841,-121.766578],[36.621138,-121.744287],[36.62257,-121.773651]] },
  { id: "northstar-mtb-loop", name: "Northstar Mountain Bike Trails Loop", activity: "MTB", difficulty: "Hard", distanceMi: 7.2, elevationFt: 1700, surface: "Mixed", heatCount: 65, coords: [[39.2730,-120.1210],[39.2760,-120.1300],[39.2690,-120.1330],[39.2730,-120.1210]] },
  { id: "mount-tam-old-railroad-mtb", name: "Mount Tam Old Railroad Grade MTB Loop", activity: "MTB", difficulty: "Hard", distanceMi: 16.3, elevationFt: 2000, surface: "Mixed", heatCount: 61, coords: [[37.900264,-122.553986],[37.913839,-122.582224],[37.922686,-122.596006],[37.900264,-122.553986]] },
  { id: "snow-summit-towne-trail-mtb", name: "Snow Summit Towne Trail MTB Out-and-Back", activity: "MTB", difficulty: "Moderate", distanceMi: 3.2, elevationFt: 500, surface: "Mixed", heatCount: 56, coords: [[34.2360,-116.8910],[34.2310,-116.9090],[34.2360,-116.8910]] },
  { id: "annadel-mtb-trails-loop", name: "Annadel State Park MTB Trails Loop", activity: "MTB", difficulty: "Hard", distanceMi: 5.6, elevationFt: 800, surface: "Singletrack", heatCount: 62, coords: [[38.445433,-122.620436],[38.438187,-122.614626],[38.430737,-122.614939],[38.445433,-122.620436]] },
  { id: "wilder-ranch-mtb-coastal-trail", name: "Wilder Ranch Coastal MTB Trail", activity: "MTB", difficulty: "Moderate", distanceMi: 2.6, elevationFt: 120, surface: "Mixed", heatCount: 57, coords: [[36.955398,-122.087979],[36.962547,-122.117712]] },
  { id: "miwok-trail-mtb-outback", name: "Miwok Trail MTB Out-and-Back", activity: "MTB", difficulty: "Hard", distanceMi: 3.5, elevationFt: 550, surface: "Singletrack", heatCount: 61, coords: [[37.871051,-122.544706],[37.876609,-122.552556],[37.871051,-122.544706]] },
  { id: "mori-ridge-mtb-outback", name: "Mori Ridge Trail MTB Out-and-Back", activity: "MTB", difficulty: "Moderate", distanceMi: 1.5, elevationFt: 200, surface: "Singletrack", heatCount: 45, coords: [[37.618683,-122.463613],[37.618285,-122.476721],[37.618683,-122.463613]] },
  { id: "sneath-lane-trail-mtb-outback", name: "Sneath Lane Trail MTB Out-and-Back", activity: "MTB", difficulty: "Moderate", distanceMi: 3.4, elevationFt: 400, surface: "Mixed", heatCount: 52, coords: [[37.619197,-122.453936],[37.605778,-122.45838],[37.619197,-122.453936]] },
  { id: "briones-crest-trail-mtb-outback", name: "Briones Crest Trail MTB Out-and-Back", activity: "MTB", difficulty: "Hard", distanceMi: 1.7, elevationFt: 350, surface: "Singletrack", heatCount: 47, coords: [[37.943851,-122.140567],[37.948395,-122.151885],[37.943851,-122.140567]] },
  { id: "abrigo-valley-trail-mtb-outback", name: "Abrigo Valley Trail MTB Out-and-Back", activity: "MTB", difficulty: "Moderate", distanceMi: 1.5, elevationFt: 250, surface: "Singletrack", heatCount: 43, coords: [[37.947295,-122.153331],[37.940893,-122.158661],[37.947295,-122.153331]] },
  { id: "sheep-camp-trail-mtb-outback", name: "Sheep Camp Trail MTB Out-and-Back", activity: "MTB", difficulty: "Moderate", distanceMi: 2.2, elevationFt: 300, surface: "Singletrack", heatCount: 44, coords: [[37.504054,-122.320259],[37.493523,-122.310805],[37.504054,-122.320259]] },
  { id: "black-oak-trail-mtb-outback", name: "Black Oak Trail MTB Out-and-Back", activity: "MTB", difficulty: "Moderate", distanceMi: 1.5, elevationFt: 300, surface: "Singletrack", heatCount: 46, coords: [[37.942638,-122.150297],[37.935702,-122.149908],[37.942638,-122.150297]] },
  { id: "fortuna-saddle-mtb-outback", name: "Fortuna Saddle Trail MTB Out-and-Back", activity: "MTB", difficulty: "Hard", distanceMi: 2.2, elevationFt: 450, surface: "Singletrack", heatCount: 58, coords: [[32.835533,-117.063516],[32.846219,-117.052452],[32.835533,-117.063516]] },
  { id: "hidden-falls-trail-mtb-outback", name: "Hidden Falls Trail MTB Out-and-Back", activity: "MTB", difficulty: "Moderate", distanceMi: 1.5, elevationFt: 300, surface: "Singletrack", heatCount: 50, coords: [[37.097556,-122.114663],[37.092118,-122.114248],[37.097556,-122.114663]] },
  { id: "old-railroad-grade-mtb-outback", name: "Old Railroad Grade Fire Road MTB Out-and-Back", activity: "MTB", difficulty: "Moderate", distanceMi: 7.4, elevationFt: 1100, surface: "Mixed", heatCount: 57, coords: [[37.928846,-122.584007],[37.919257,-122.572891],[37.928846,-122.584007]] },
  { id: "towne-trail-mtb-outback", name: "Towne Trail MTB Out-and-Back", activity: "MTB", difficulty: "Moderate", distanceMi: 2.1, elevationFt: 400, surface: "Mixed", heatCount: 53, coords: [[34.236020,-116.891000],[34.235665,-116.905957],[34.236020,-116.891000]] },
  { id: "north-burma-trail-mtb-outback", name: "North Burma Trail MTB Out-and-Back", activity: "MTB", difficulty: "Hard", distanceMi: 1.9, elevationFt: 450, surface: "Singletrack", heatCount: 48, coords: [[38.43518,-122.623945],[38.443233,-122.631496],[38.43518,-122.623945]] },
  { id: "northstar-easy-rider-mtb", name: "Northstar Easy Rider MTB Segment", activity: "MTB", difficulty: "Moderate", distanceMi: 1.1, elevationFt: 250, surface: "Singletrack", heatCount: 55, coords: [[39.272222,-120.123385],[39.264919,-120.124182],[39.272222,-120.123385]] },
  { id: "northstar-mineshaft-mtb", name: "Northstar Mineshaft MTB Segment", activity: "MTB", difficulty: "Hard", distanceMi: 1.0, elevationFt: 250, surface: "Singletrack", heatCount: 53, coords: [[39.264762,-120.124380],[39.266836,-120.129831],[39.264762,-120.124380]] },
  { id: "berkeley-marina-albany-bulb-loop", name: "Berkeley Marina–Albany Bulb Bay Trail Loop", activity: "Run", difficulty: "Moderate", distanceMi: 7.3, elevationFt: 90, surface: "Paved", heatCount: 41, coords: [[37.86359,-122.317827],[37.874184,-122.317368],[37.889374,-122.320969],[37.890994,-122.32501],[37.86359,-122.317827]] },
  { id: "presidio-west-bluff-loop", name: "Presidio West Bluff Trails Loop", activity: "Run", difficulty: "Moderate", distanceMi: 4.8, elevationFt: 420, surface: "Mixed", heatCount: 44, coords: [[37.800931,-122.46488],[37.805998,-122.473039],[37.800626,-122.480357],[37.792011,-122.474044],[37.800931,-122.46488]] },
  { id: "dipsea-muir-woods-loop-run", name: "Dipsea–Muir Woods Trail Run", activity: "Run", difficulty: "Hard", distanceMi: 8.6, elevationFt: 1800, surface: "Singletrack", heatCount: 39, coords: [[37.904011,-122.545988],[37.901897,-122.555153],[37.899055,-122.569903],[37.898981,-122.577416],[37.904011,-122.545988]] },
  { id: "fort-funston-coastal-run", name: "Fort Funston Coastal Run", activity: "Run", difficulty: "Moderate", distanceMi: 3.6, elevationFt: 260, surface: "Mixed", heatCount: 38, coords: [[37.711967,-122.502841],[37.717581,-122.504033],[37.722958,-122.503105],[37.728168,-122.501701],[37.711967,-122.502841]] },
  { id: "palo-alto-baylands-shoreline-run", name: "Palo Alto Baylands to Shoreline Run", activity: "Run", difficulty: "Easy", distanceMi: 3.4, elevationFt: 50, surface: "Mixed", heatCount: 36, coords: [[37.444282,-122.10528],[37.437981,-122.10998],[37.430068,-122.110093],[37.42403,-122.101186]] },
  { id: "golden-gate-sausalito-road-loop", name: "Golden Gate Bridge–Sausalito Road Loop", activity: "Road", difficulty: "Moderate", distanceMi: 11.7, elevationFt: 700, surface: "Paved", heatCount: 47, coords: [[37.803857,-122.464986],[37.810973,-122.477388],[37.832014,-122.477863],[37.857877,-122.484767],[37.803857,-122.464986]] },
  { id: "fairfax-alpine-dam-gravel-loop", name: "Fairfax–Alpine Dam Mixed-Surface Loop", activity: "Road", difficulty: "Hard", distanceMi: 23.1, elevationFt: 2400, surface: "Mixed", heatCount: 35, coords: [[37.986967,-122.588005],[37.966848,-122.630682],[37.939215,-122.638247],[37.936738,-122.612465],[37.986967,-122.588005]] },
  { id: "alameda-bay-farm-shoreline-ride", name: "Alameda and Bay Farm Shoreline Ride", activity: "Road", difficulty: "Moderate", distanceMi: 15.2, elevationFt: 120, surface: "Mixed", heatCount: 37, coords: [[37.785079,-122.282006],[37.770989,-122.278006],[37.754991,-122.252401],[37.738026,-122.248025],[37.785079,-122.282006]] },
  { id: "golden-gate-park-road-loop", name: "Golden Gate Park Road Loop", activity: "Road", difficulty: "Easy", distanceMi: 9, elevationFt: 220, surface: "Paved", heatCount: 49, coords: [[37.769039,-122.510132],[37.769018,-122.489955],[37.769225,-122.469982],[37.769047,-122.450631],[37.761995,-122.478111],[37.769039,-122.510132]] },
  { id: "almaden-valley-road-loop", name: "Almaden Valley Road Loop", activity: "Road", difficulty: "Moderate", distanceMi: 13.2, elevationFt: 650, surface: "Paved", heatCount: 33, coords: [[37.251984,-121.886062],[37.234998,-121.874824],[37.216999,-121.866213],[37.230614,-121.841923],[37.251984,-121.886062]] },
  { id: "skeggs-point-demo-mtb-loop", name: "Skeggs Point Demo Forest MTB Loop", activity: "MTB", difficulty: "Hard", distanceMi: 9.3, elevationFt: 1600, surface: "Singletrack", heatCount: 42, coords: [[37.402993,-122.330859],[37.41019,-122.333451],[37.413511,-122.323356],[37.400712,-122.319164],[37.402993,-122.330859]] },
  { id: "joaquin-miller-palos-colorados-mtb-loop", name: "Joaquin Miller Palos Colorados MTB Loop", activity: "MTB", difficulty: "Hard", distanceMi: 6.9, elevationFt: 1100, surface: "Singletrack", heatCount: 45, coords: [[37.813013,-122.18699],[37.819171,-122.180794],[37.826524,-122.182747],[37.822019,-122.193019],[37.813013,-122.18699]] },
  { id: "coyote-hills-mtb-loop", name: "Coyote Hills Bayview MTB Loop", activity: "MTB", difficulty: "Moderate", distanceMi: 5.8, elevationFt: 500, surface: "Mixed", heatCount: 32, coords: [[37.546418,-122.103],[37.549576,-122.087039],[37.560154,-122.093847],[37.559301,-122.099391],[37.546418,-122.103]] },
  { id: "briones-black-oak-mott-peak-mtb-loop", name: "Briones Black Oak–Mott Peak MTB Loop", activity: "MTB", difficulty: "Hard", distanceMi: 4.2, elevationFt: 800, surface: "Singletrack", heatCount: 34, coords: [[37.935702,-122.149908],[37.943883,-122.14055],[37.947309,-122.15331],[37.935702,-122.149908]] },
  { id: "china-camp-shoreline-mtb-outback", name: "China Camp Shoreline MTB Out-and-Back", activity: "MTB", difficulty: "Moderate", distanceMi: 3.4, elevationFt: 350, surface: "Mixed", heatCount: 31, coords: [[38.005331,-122.497219],[38.007477,-122.482611],[38.006305,-122.475195],[38.005331,-122.497219]] }
].map(route => {
  const profileShape = [0.08,0.18,0.32,0.48,0.67,0.84,1,0.9,0.72,0.52,0.31,0.12];
  return {
    ...route,
    estTime: estimateRouteTime(route),
    elevationProfile: profileShape.map(height => Math.round(route.elevationFt * height)),
    estimatedElevation: true,
    notes: {
      lighting: "Plan for daylight; most routes have limited lighting",
      waterRestrooms: "Facilities vary by trailhead; check access before departing",
      bestTime: "Dry daylight hours; check current conditions",
      beginnerTip: route.activity === "MTB"
        ? "Confirm bike access and trail conditions before riding"
        : route.activity === "Road"
          ? "Use lights, stay visible, and check road conditions"
          : "Use marked shared paths and respect closures"
    }
  };
});

const waymarkedRoutes = Array.isArray(window.WAYMARKED_ROUTES) ? window.WAYMARKED_ROUTES : [];
if (!waymarkedRoutes.length) console.error("The bundled Waymarked Trails route catalog did not load");
let routes = [...seedRoutes, ...additionalRoutes, ...waymarkedRoutes].map(route => ({
  ...route,
  estTime: estimateRouteTime(route),
  estimatedElevation: route.estimatedElevation !== false,
  heatCount: 0
}));
const storedCustom = safeGet("openpace_custom_routes", []);
if (Array.isArray(storedCustom)) {
  const validCustomRoutes = storedCustom.filter(route =>
    route &&
    typeof route.id === "string" &&
    typeof route.name === "string" &&
    ["Run", "Road", "MTB"].includes(route.activity) &&
    ["Easy", "Moderate", "Hard"].includes(route.difficulty) &&
    Number.isFinite(route.distanceMi) &&
    Number.isFinite(route.elevationFt) &&
    Number.isFinite(route.heatCount) &&
    Array.isArray(route.coords) &&
    route.coords.length > 1 &&
    route.coords.every(point =>
      Array.isArray(point) &&
      point.length === 2 &&
      Number.isFinite(point[0]) &&
      Number.isFinite(point[1]) &&
      Math.abs(point[0]) <= 90 &&
      Math.abs(point[1]) <= 180
    ) &&
    Array.isArray(route.elevationProfile) &&
    route.elevationProfile.length > 0 &&
    route.elevationProfile.every(Number.isFinite) &&
    route.notes &&
    ["lighting", "waterRestrooms", "bestTime", "beginnerTip"].every(key => typeof route.notes[key] === "string")
  );
  routes = routes.concat(validCustomRoutes);
  if (validCustomRoutes.length !== storedCustom.length) {
    showToast("Some saved routes were skipped because their data was incomplete");
  }
}
const storedCounts = safeGet("openpace_heat_counts", {});
if (storedCounts && typeof storedCounts === "object") {
  routes.forEach(route => {
    if (Number.isFinite(storedCounts[route.id])) route.heatCount = storedCounts[route.id];
    else if (route.custom) route.heatCount = 0;
  });
}

const customRouteGeometryCache = safeGet("openpace_custom_route_geometry_v1", {});
const routeGeometryRequests = new Map();
function isValidRouteGeometry(coords) {
  return Array.isArray(coords) &&
    coords.length > 1 &&
    coords.every(point =>
      Array.isArray(point) &&
      point.length === 2 &&
      Number.isFinite(point[0]) &&
      Number.isFinite(point[1]) &&
      Math.abs(point[0]) <= 90 &&
      Math.abs(point[1]) <= 180
    );
}
if (customRouteGeometryCache && typeof customRouteGeometryCache === "object" && !Array.isArray(customRouteGeometryCache)) {
  routes.filter(route => route.custom).forEach(route => {
    const cached = customRouteGeometryCache[route.id];
    if (!cached || !isValidRouteGeometry(cached.coords)) return;
    route.mapCoords = cached.coords;
    if (isValidRouteGeometry(cached.waypoints)) route.coords = cached.waypoints;
    if (Number.isFinite(cached.distanceMi)) {
      route.distanceMi = cached.distanceMi;
      route.estTime = estimateRouteTime(route);
    }
  });
}

let activityFilter = "All";
let difficultyFilter = "All";
let heatVisible = true;
let selectedRouteId = null;
let map;
let routeLines = [];
let routeClusters = [];
let routeLineById = new Map();
let routeBoundsById = new Map();
let mapRenderScheduled = false;
let routeMapInteracted = false;
let routeGeometryLoadPromise = null;
let routeGeometryReady = false;
let stravaConnected = false;
let stravaSyncPromise = null;
let baseMapReady = false;
let baseMapUnavailable = false;
let pinMode = false;
let previewMarkers = [];
let pendingPin = null;
let locationMarker = null;

function setMapStatus(message, isError = false) {
  $("#map-status-text").textContent = message;
  $("#map-status").classList.toggle("map-status-error", isError);
  $(".map-status-spinner").classList.toggle("hidden", isError);
  $("#map-status").classList.remove("hidden");
}

function finishMapStatus() {
  if (routeGeometryReady && baseMapReady && !baseMapUnavailable) $("#map-status").classList.add("hidden");
}

function initMap() {
  if (!window.L) {
    baseMapUnavailable = true;
    setMapStatus("The map library failed to load; check the site assets", true);
    ["#suggest-route", "#near-me", "#reset-view"].forEach(selector => { $(selector).disabled = true; });
    renderRouteCards();
    routeGeometryLoadPromise = loadRouteGeometries();
    return;
  }
  map = L.map("map", { zoomControl: false, maxZoom: 19 }).setView([37.77, -122.44], 9);
  L.control.zoom({ position: "bottomright" }).addTo(map);
  const basemaps = [
    {
      name: "OpenStreetMap",
      layer: L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &middot; Route data: <a href="https://waymarkedtrails.org/">Waymarked Trails</a> / <a href="https://www.openstreetmap.org/copyright">OpenStreetMap (ODbL)</a>'
      })
    },
    {
      name: "Esri Topographic",
      layer: L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}", {
        maxZoom: 19,
        attribution: 'Tiles &copy; Esri. Sources: Esri, HERE, Garmin, USGS, Intermap, INCREMENT P, NRCan, Esri Japan, METI, Esri China (Hong Kong), Esri Korea, Esri (Thailand), NGCC, and the GIS User Community &middot; Route data: <a href="https://waymarkedtrails.org/">Waymarked Trails</a> / <a href="https://www.openstreetmap.org/copyright">OpenStreetMap (ODbL)</a>'
      })
    }
  ];
  let activeBasemapIndex = 0;
  const showNextBasemap = (index, message) => {
    if (index !== activeBasemapIndex) return;
    baseMapReady = false;
    baseMapUnavailable = true;
    if (index < basemaps.length - 1) {
      activeBasemapIndex++;
      const nextBasemap = basemaps[activeBasemapIndex];
      map.removeLayer(basemaps[index].layer);
      setMapStatus(message || `${basemaps[index].name} tiles failed; trying ${nextBasemap.name}`, true);
      addBasemap(activeBasemapIndex);
    } else {
      setMapStatus("All map tile providers failed; check your connection", true);
    }
  };
  const addBasemap = index => {
    const basemap = basemaps[index];
    let tileErrors = 0;
    let loadTimeout;
    basemap.layer.on("loading", () => {
      clearTimeout(loadTimeout);
      tileErrors = 0;
      baseMapReady = false;
      loadTimeout = setTimeout(() => {
        if (!baseMapReady) showNextBasemap(index, `${basemap.name} tiles timed out; trying another map`);
      }, 12000);
    });
    basemap.layer.on("tileerror", () => {
      tileErrors++;
      if (index !== activeBasemapIndex) return;
      showNextBasemap(index);
    });
    basemap.layer.on("load", () => {
      if (index !== activeBasemapIndex || tileErrors) return;
      clearTimeout(loadTimeout);
      baseMapReady = true;
      baseMapUnavailable = false;
      finishMapStatus();
    });
    basemap.layer.addTo(map);
  };
  addBasemap(activeBasemapIndex);
  map.on("dragstart", () => { routeMapInteracted = true; });
  map.on("zoomstart", event => { if (event.originalEvent) routeMapInteracted = true; });
  map.on("moveend zoomend", scheduleMapLayerRender);
  map.on("click", event => {
    if (!pinMode) return;
    const point = [event.latlng.lat, event.latlng.lng];
    if (!pendingPin) {
      pendingPin = [point];
      previewMarkers.push(L.circleMarker(point, {
        radius: 7, color: "#ffffff", weight: 2, fillColor: "#16a34a", fillOpacity: 1
      }).addTo(map));
      $("#pin-banner span").textContent = "Click the map to set the route end point";
      return;
    }

    pendingPin.push(point);
    previewMarkers.push(L.circleMarker(point, {
      radius: 7, color: "#ffffff", weight: 2, fillColor: "#f97316", fillOpacity: 1
    }).addTo(map));
    pinMode = false;
    $("#pin-banner").classList.add("hidden");
    $("#map").classList.remove("crosshair");
    $("#suggest-modal").classList.remove("hidden");
  });
  renderMapLayers();
  renderRouteCards();
  setMapStatus("Loading map tiles and verified route geometry");
  routeGeometryLoadPromise = loadRouteGeometries();
}

function distanceMeters(start, end) {
  const radians = degrees => degrees * Math.PI / 180;
  const latitudeDelta = radians(end[0] - start[0]);
  const longitudeDelta = radians(end[1] - start[1]);
  const startLatitude = radians(start[0]);
  const endLatitude = radians(end[0]);
  const a = Math.min(1,
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(startLatitude) * Math.cos(endLatitude) * Math.sin(longitudeDelta / 2) ** 2
  );
  return 6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function estimateRouteTime(route) {
  const pace = route.activity === "Run" ? [9, 12] : route.activity === "Road" ? [4, 6] : [10, 15];
  const lower = Math.max(10, Math.round(route.distanceMi * pace[0]));
  const upper = Math.max(15, Math.round(route.distanceMi * pace[1]));
  return `${formatDurationMinutes(lower)}–${formatDurationMinutes(upper)}`;
}

function formatDurationMinutes(totalMinutes) {
  const minutes = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  if (!hours) return `${minutes} min`;
  if (!remainder) return `${hours} hr`;
  return `${hours} hr ${remainder} min`;
}

function fitRouteBounds(routeList) {
  if (!map) return;
  const coordinates = routeList.flatMap(route => route.mapCoords || []);
  if (coordinates.length) map.fitBounds(L.latLngBounds(coordinates), { padding: [32, 32], maxZoom: 11 });
}

function decodePolyline(encoded, precision = 6) {
  const coordinates = [];
  const factor = 10 ** precision;
  let index = 0;
  let latitude = 0;
  let longitude = 0;

  while (index < encoded.length) {
    const deltas = [];
    for (let coordinate = 0; coordinate < 2; coordinate++) {
      let result = 0;
      let shift = 0;
      let chunk;
      do {
        if (index >= encoded.length) throw new Error("Route geometry data is incomplete");
        chunk = encoded.charCodeAt(index++) - 63;
        if (chunk < 0 || chunk > 63) throw new Error("Route geometry data is invalid");
        result |= (chunk & 0x1f) << shift;
        shift += 5;
      } while (chunk >= 0x20);
      deltas.push(result & 1 ? ~(result >> 1) : result >> 1);
    }
    latitude += deltas[0];
    longitude += deltas[1];
    coordinates.push([latitude / factor, longitude / factor]);
  }
  return coordinates;
}

async function loadRouteGeometry(route, renderWhenReady = true) {
  if (route.mapCoords) return true;
  if (routeGeometryRequests.has(route.id)) return routeGeometryRequests.get(route.id);

  const request = (async () => {
    try {
      const costing = route.activity === "Run" ? "pedestrian" : "bicycle";
      const requestBody = {
        locations: route.coords.map(([lat, lon]) => ({ lat, lon, type: "break" })),
        costing,
        units: "kilometers"
      };
      if (route.activity === "Road") requestBody.costing_options = { bicycle: { bicycle_type: "road" } };
      if (route.activity === "MTB") requestBody.costing_options = { bicycle: { bicycle_type: "cross" } };
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 20000);
      let response;
      try {
        response = await fetch("https://valhalla1.openstreetmap.de/route", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(requestBody),
          signal: controller.signal
        });
      } finally {
        clearTimeout(timeout);
      }
      if (!response.ok) throw new Error(`Routing service returned HTTP ${response.status}`);

      const result = await response.json();
      const trip = result.trip;
      if (trip?.status !== 0 || !Array.isArray(trip.legs) || trip.legs.length !== route.coords.length - 1) {
        throw new Error(trip?.status_message || "Routing service did not return a complete path");
      }
      const pathSegments = trip.legs.map(leg => decodePolyline(leg.shape));
      const mappedCoords = pathSegments.flatMap((segment, index) => index ? segment.slice(1) : segment);
      if (!isValidRouteGeometry(mappedCoords)) throw new Error("Routing service returned invalid route geometry");
      const matchedWaypoints = route.coords.map(anchor => {
        let nearestPoint = null;
        let nearestDistance = Infinity;
        mappedCoords.forEach(point => {
          const distance = distanceMeters(anchor, point);
          if (distance < nearestDistance) {
            nearestPoint = point;
            nearestDistance = distance;
          }
        });
        return { point: nearestPoint, distance: nearestDistance };
      });
      if (matchedWaypoints.some(match => match.distance > 200)) {
        throw new Error("A route waypoint is too far from a mapped road or path");
      }

      route.mapCoords = mappedCoords;
      routeBoundsById.delete(route.id);
      route.mappingFailed = false;
      route.coords = matchedWaypoints.map(match => match.point);
      const routeLengthKm = Number(trip.summary?.length);
      if (Number.isFinite(routeLengthKm)) route.distanceMi = Math.round(routeLengthKm / 1.609344 * 10) / 10;
      route.estTime = estimateRouteTime(route);
      customRouteGeometryCache[route.id] = {
        coords: mappedCoords,
        waypoints: route.coords,
        distanceMi: route.distanceMi
      };
      safeSet("openpace_custom_route_geometry_v1", customRouteGeometryCache);
      if (renderWhenReady) {
        renderMapLayers();
        renderRouteCards();
        if (selectedRouteId === route.id) $("#route-detail").innerHTML = renderRouteDetail(route);
      }
      return true;
    } catch (error) {
      route.mappingFailed = true;
      console.warn(`Could not load mapped geometry for ${route.id}`, error);
      if (renderWhenReady) {
        renderMapLayers();
        if (selectedRouteId === route.id) $("#route-detail").innerHTML = renderRouteDetail(route);
      }
      return false;
    } finally {
      routeGeometryRequests.delete(route.id);
    }
  })();
  routeGeometryRequests.set(route.id, request);
  return request;
}

async function loadRouteGeometries() {
  let failures = 0;
  try {
    const response = await fetch("./route-geometry.json?v=15");
    if (!response.ok) throw new Error(`Route geometry file returned HTTP ${response.status}`);
    const routeData = await response.json();
    routes.filter(route => !route.custom).forEach(route => {
      const entry = routeData.routes?.[route.id];
      try {
        const coords = entry && typeof entry.geometry === "string" ? decodePolyline(entry.geometry) : [];
        if (
          !isValidRouteGeometry(coords) ||
          !isValidRouteGeometry(entry.waypoints) ||
          !Number.isFinite(entry.maxSnapDistanceM) ||
          entry.maxSnapDistanceM > 200 ||
          !Number.isFinite(entry.distanceMi)
        ) {
          throw new Error("No verified road/path geometry is available");
        }
        route.mapCoords = coords;
        route.mappingFailed = false;
        route.coords = Array.isArray(entry.waypoints) ? entry.waypoints : route.coords;
        if (Number.isFinite(entry.distanceMi)) route.distanceMi = entry.distanceMi;
        route.estTime = estimateRouteTime(route);
      } catch (error) {
        route.mappingFailed = true;
        failures++;
        console.warn(`Could not load mapped geometry for ${route.id}`, error);
      }
    });
  } catch (error) {
    failures = routes.filter(route => !route.custom && !route.mapCoords).length;
    routes.filter(route => !route.custom && !route.mapCoords).forEach(route => { route.mappingFailed = true; });
    console.error("Could not load verified route geometry", error);
  }

  const customRoutes = routes.filter(route => route.custom && !route.mapCoords);
  const workers = Array.from({ length: Math.min(3, customRoutes.length) }, async (_, index) => {
    for (let routeIndex = index; routeIndex < customRoutes.length; routeIndex += 3) {
      if (!await loadRouteGeometry(customRoutes[routeIndex], false)) failures++;
    }
  });
  await Promise.all(workers);
  renderMapLayers();
  renderRouteCards();
  const selectedRoute = routes.find(route => route.id === selectedRouteId);
  if (selectedRoute) $("#route-detail").innerHTML = renderRouteDetail(selectedRoute);
  routeGeometryReady = true;
  finishMapStatus();
  if (!routeMapInteracted && !selectedRouteId) fitRouteBounds(getFilteredRoutes());
  if (failures) showToast("Some routes could not be verified; their map lines were hidden");
}

function getFilteredRoutes() {
  return routes.filter(route =>
    (activityFilter === "All" || route.activity === activityFilter) &&
    (difficultyFilter === "All" || route.difficulty === difficultyFilter)
  );
}

function renderMapLayers() {
  if (!map) return;
  routeLines.forEach(line => map.removeLayer(line));
  routeLines = [];
  routeClusters.forEach(cluster => map.removeLayer(cluster));
  routeClusters = [];
  routeLineById.clear();

  const filtered = getFilteredRoutes();
  const maxLoggedRides = routes.reduce((max, route) => Math.max(max, route.heatCount || 0), 0);
  $("#heat-legend").classList.toggle("hidden", !heatVisible || !filtered.length);

  const mappedRoutes = filtered.filter(route => Array.isArray(route.mapCoords) && route.mapCoords.length > 1);
  if (map.getZoom() < 9) {
    const groups = new Map();
    mappedRoutes.forEach(route => {
      const center = route.mapCoords[Math.floor(route.mapCoords.length / 2)];
      const point = map.latLngToContainerPoint(center);
      if (point.x < -48 || point.y < -48 || point.x > map.getSize().x + 48 || point.y > map.getSize().y + 48) return;
      const key = `${Math.floor(point.x / 72)}:${Math.floor(point.y / 72)}`;
      const group = groups.get(key) || { x: 0, y: 0, routes: [] };
      group.x += center[0];
      group.y += center[1];
      group.routes.push(route);
      groups.set(key, group);
    });

    groups.forEach(group => {
      const count = group.routes.length;
      const center = [group.x / count, group.y / count];
      const label = `${count} ${count === 1 ? "route" : "routes"} in this area`;
      const marker = L.marker(center, {
        title: label,
        keyboard: true,
        icon: L.divIcon({
          className: "route-cluster-icon",
          html: `<span><strong>${count}</strong><small>${count === 1 ? "route" : "routes"}</small></span>`,
          iconSize: [66, 50],
          iconAnchor: [33, 25]
        })
      }).addTo(map);
      marker.on("click", event => {
        L.DomEvent.stopPropagation(event);
        routeMapInteracted = true;
        const zoom = Math.min(13, map.getZoom() + (count === 1 ? 4 : 2));
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) map.setView(center, zoom);
        else map.flyTo(center, zoom, { duration: 0.65 });
      });
      routeClusters.push(marker);
    });
    return;
  }

  const viewport = map.getBounds().pad(0.15);
  const visibleRoutes = mappedRoutes.filter(route => {
    if (route.id === selectedRouteId) return true;
    let bounds = routeBoundsById.get(route.id);
    if (!bounds) {
      bounds = L.latLngBounds(route.mapCoords);
      routeBoundsById.set(route.id, bounds);
    }
    return bounds.intersects(viewport);
  });

  visibleRoutes.forEach(route => {
    const selected = route.id === selectedRouteId;
    const heatIntensity = getRideHeatIntensity(route, maxLoggedRides);
    const heatColor = getRideHeatColor(heatIntensity);
    const casing = L.polyline(route.mapCoords, {
      color: heatVisible ? heatColor : "#0b1120",
      weight: selected ? 10 : 5 + heatIntensity * 2.5,
      opacity: heatVisible ? 0.16 + heatIntensity * 0.16 : 0.9,
      lineCap: "round",
      lineJoin: "round",
      interactive: false
    }).addTo(map);
    routeLines.push(casing);
  });

  visibleRoutes.forEach(route => {
    const selected = route.id === selectedRouteId;
    const heatIntensity = getRideHeatIntensity(route, maxLoggedRides);
    const baseColor = selected ? "#ffcc8a" : (heatVisible ? getRideHeatColor(heatIntensity) : "#94a3b8");
    const baseWeight = selected ? 6 : 3.5 + heatIntensity * 1.2;
    const line = L.polyline(route.mapCoords, {
      color: baseColor,
      weight: baseWeight,
      opacity: selected ? 1 : (heatVisible
        ? 0.68 + heatIntensity * 0.32
        : 0.85),
      lineCap: "round",
      lineJoin: "round",
      className: `route-map-line${selected ? " route-map-line-selected" : ""}`
    }).addTo(map);
    routeLineById.set(route.id, { line, baseColor, baseWeight });
    line.on("mouseover", () => setRouteHover(route.id, true));
    line.on("mouseout", () => setRouteHover(route.id, false));
    line.on("click", event => {
      L.DomEvent.stopPropagation(event);
      selectRoute(route.id);
    });
    routeLines.push(line);
  });
}

function getRideHeatIntensity(route, maxLoggedRides) {
  const count = Number.isFinite(route.heatCount) ? Math.max(0, route.heatCount) : 0;
  if (count === 0 || maxLoggedRides === 0) return 0;
  return Math.log1p(count) / Math.log1p(maxLoggedRides);
}

function getRideHeatColor(intensity) {
  const low = [251, 146, 60];
  const high = [255, 241, 199];
  const amount = Math.max(0, Math.min(1, intensity));
  const channels = low.map((value, index) => Math.round(value + (high[index] - value) * amount));
  return `rgb(${channels.join(", ")})`;
}

function scheduleMapLayerRender() {
  if (mapRenderScheduled) return;
  mapRenderScheduled = true;
  requestAnimationFrame(() => {
    mapRenderScheduled = false;
    renderMapLayers();
  });
}

function setRouteHover(id, active) {
  const card = $$(".route-card").find(item => item.dataset.routeId === id);
  if (card) card.classList.toggle("is-hovered", active);
  const routeLine = routeLineById.get(id);
  if (!routeLine) return;
  routeLine.line.setStyle({
    color: active ? "#fff1c7" : routeLine.baseColor,
    weight: active ? 7 : routeLine.baseWeight
  });
  routeLine.line.getElement()?.classList.toggle("route-map-line-hover", active);
  if (active) routeLine.line.bringToFront();
}

function renderRouteCards() {
  const filtered = getFilteredRoutes();
  $("#route-count").textContent = `${filtered.length} ${filtered.length === 1 ? "route" : "routes"}`;
  $("#route-card-list").innerHTML = filtered.length ? filtered.map(route => `
    <button class="route-card ${route.id === selectedRouteId ? "selected" : ""}" type="button" data-route-id="${route.id}">
      <span class="route-icon">${route.activity === "Run" ? "R" : route.activity === "Road" ? "B" : "M"}</span>
      <span>
        <h3>${escapeHtml(route.name)}</h3>
        <span class="route-card-meta">${Number(route.distanceMi).toFixed(1)} mi · ~${route.elevationFt} ft · ${route.difficulty}${route.region ? ` · ${escapeHtml(route.region)}` : ""}</span>
      </span>
      <span class="route-heat" aria-label="${route.heatCount} personal route logs">You · ${route.heatCount}</span>
    </button>
  `).join("") : '<p class="route-empty">No routes match these filters. Try another activity or difficulty.</p>';
  $$(".route-card").forEach(card => {
    card.addEventListener("click", () => selectRoute(card.dataset.routeId));
    card.addEventListener("mouseenter", () => setRouteHover(card.dataset.routeId, true));
    card.addEventListener("mouseleave", () => setRouteHover(card.dataset.routeId, false));
    card.addEventListener("focus", () => setRouteHover(card.dataset.routeId, true));
    card.addEventListener("blur", () => setRouteHover(card.dataset.routeId, false));
  });
}

function selectRoute(id) {
  const route = routes.find(item => item.id === id);
  if (!route) return;
  selectedRouteId = id;
  $("#sidebar-list").classList.add("hidden");
  const detail = $("#route-detail");
  detail.classList.remove("hidden");
  detail.innerHTML = renderRouteDetail(route);
  renderRouteCards();
  renderMapLayers();

  const fitSelectedRoute = () => {
    const coords = route.mapCoords;
    if (!map || !coords || selectedRouteId !== id) return;
    const bounds = L.latLngBounds(coords);
    const padding = { padding: [32, 32], maxZoom: 14 };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) map.fitBounds(bounds, padding);
    else map.flyToBounds(bounds, { ...padding, duration: 0.8 });
  };
  fitSelectedRoute();
  if (!route.mapCoords) {
    const mapping = route.custom ? loadRouteGeometry(route) : routeGeometryLoadPromise;
    mapping?.then(mapped => {
      if (!mapped && route.custom && selectedRouteId === id) {
        showToast("This route could not be matched to mapped paths; no line was drawn");
      }
      fitSelectedRoute();
    });
  }
}

function routeDetailClickHandler(event) {
  const back = event.target.closest("#back-to-list");
  if (back) {
    selectedRouteId = null;
    $("#route-detail").classList.add("hidden");
    $("#sidebar-list").classList.remove("hidden");
    renderRouteCards();
    renderMapLayers();
    return;
  }
  const submit = event.target.closest("#submit-custom-route");
  if (submit) {
    const route = routes.find(item => item.id === selectedRouteId && item.custom);
    if (route) {
      if (route.mapCoords) {
        const url = buildSubmitRouteUrl(route);
        if (url) {
          openRouteIssue(url);
        } else {
          void copyRouteJson(route);
        }
      } else {
        const popup = getGitHubRepoPath() ? reserveSubmissionWindow() : null;
        void shareCustomRoute(route, popup, Boolean(getGitHubRepoPath()));
      }
    }
    return;
  }
  const log = event.target.closest("#log-route");
  if (log) {
    const route = routes.find(item => item.id === selectedRouteId);
    if (!route) return;
    route.heatCount += 1;
    const counts = safeGet("openpace_heat_counts", {});
    counts[route.id] = route.heatCount;
    safeSet("openpace_heat_counts", counts);
    const logged = Number(safeGet("openpace_logged_count", 0)) + 1;
    safeSet("openpace_logged_count", logged);
    selectRoute(route.id);
    showToast("Route logged · Your personal count increased");
  }
}

$("#route-detail").addEventListener("click", routeDetailClickHandler);

function reserveSubmissionWindow() {
  try {
    const popup = window.open("about:blank", "_blank");
    if (!popup) return null;
    popup.opener = null;
    popup.document.body.textContent = "OpenPace is matching this route before preparing the submission…";
    return popup;
  } catch (error) {
    console.info("Could not reserve a route submission tab:", error.message);
    return null;
  }
}

async function shareCustomRoute(route, popup = null, popupWasReserved = false) {
  if (!route.mapCoords) {
    const mapped = await loadRouteGeometry(route, false);
    if (!mapped) {
      if (popup && !popup.closed) popup.close();
      showToast("This route needs a mapped path before it can be shared.");
      return;
    }
  }
  const url = buildSubmitRouteUrl(route);
  if (!url) {
    if (popup && !popup.closed) popup.close();
    await copyRouteJson(route);
    return;
  }
  if (popup && !popup.closed) {
    popup.location.replace(url);
    return;
  }
  if (popupWasReserved) {
    showToast("The pop-up was blocked. Use Submit to OpenPace from the route details.");
    return;
  }
  openRouteIssue(url);
}

const stravaMatchToleranceM = 60;
const stravaRouteCoverageThreshold = 0.8;

function getActivityBounds(coords) {
  return coords.reduce((bounds, [lat, lon]) => ({
    minLat: Math.min(bounds.minLat, lat),
    maxLat: Math.max(bounds.maxLat, lat),
    minLon: Math.min(bounds.minLon, lon),
    maxLon: Math.max(bounds.maxLon, lon)
  }), {
    minLat: Infinity,
    maxLat: -Infinity,
    minLon: Infinity,
    maxLon: -Infinity
  });
}

function boundsOverlapWithMargin(first, second, marginM) {
  const latitudeMargin = marginM / 111320;
  const centerLatitude = (first.minLat + first.maxLat + second.minLat + second.maxLat) / 4;
  const longitudeMargin = marginM / Math.max(1, 111320 * Math.cos(centerLatitude * Math.PI / 180));
  return first.minLat <= second.maxLat + latitudeMargin &&
    first.maxLat >= second.minLat - latitudeMargin &&
    first.minLon <= second.maxLon + longitudeMargin &&
    first.maxLon >= second.minLon - longitudeMargin;
}

function samplePolyline(points, spacingM) {
  if (!Array.isArray(points) || points.length < 2) return [];
  const samples = [points[0]];
  for (let index = 1; index < points.length; index++) {
    const start = points[index - 1];
    const end = points[index];
    const length = distanceMeters(start, end);
    const steps = Math.ceil(length / spacingM);
    for (let step = 1; step <= steps; step++) {
      const fraction = step / steps;
      samples.push([
        start[0] + (end[0] - start[0]) * fraction,
        start[1] + (end[1] - start[1]) * fraction
      ]);
    }
  }
  return samples;
}

function getStravaActivityGrid(activityTracks, referenceLatitude) {
  const cellSizeM = 50;
  const longitudeScale = 111320 * Math.cos(referenceLatitude * Math.PI / 180);
  const cells = new Map();
  activityTracks.forEach(track => {
    samplePolyline(track, 20).forEach(([lat, lon]) => {
      const x = lon * longitudeScale;
      const y = lat * 111320;
      const cellX = Math.floor(x / cellSizeM);
      const cellY = Math.floor(y / cellSizeM);
      const key = `${cellX}:${cellY}`;
      const points = cells.get(key) || [];
      points.push([x, y]);
      cells.set(key, points);
    });
  });
  return { cellSizeM, cells, longitudeScale };
}

function getRouteCoverage(route, activityCoords, activityBounds, grid) {
  const routeBounds = getActivityBounds(route.mapCoords);
  if (!boundsOverlapWithMargin(routeBounds, activityBounds, stravaMatchToleranceM)) return 0;

  const routeSamples = samplePolyline(route.mapCoords, 75);
  if (!routeSamples.length) return 0;
  const cellRadius = Math.ceil(stravaMatchToleranceM / grid.cellSizeM);
  let matchedSamples = 0;
  routeSamples.forEach(([lat, lon]) => {
    const x = lon * grid.longitudeScale;
    const y = lat * 111320;
    const cellX = Math.floor(x / grid.cellSizeM);
    const cellY = Math.floor(y / grid.cellSizeM);
    let matched = false;
    for (let offsetX = -cellRadius; offsetX <= cellRadius && !matched; offsetX++) {
      for (let offsetY = -cellRadius; offsetY <= cellRadius && !matched; offsetY++) {
        const key = `${cellX + offsetX}:${cellY + offsetY}`;
        const nearby = grid.cells.get(key) || [];
        matched = nearby.some(([activityX, activityY]) =>
          Math.hypot(x - activityX, y - activityY) <= stravaMatchToleranceM
        );
      }
    }
    if (matched) matchedSamples++;
  });
  return matchedSamples / routeSamples.length;
}

function isCompatibleStravaActivity(route, activity) {
  const sportType = String(activity.sportType || "").toLowerCase();
  if (route.activity === "Run") return sportType === "run" || sportType === "trailrun";
  if (route.activity === "Road") {
    return ["ride", "gravelride", "ebikeride", "virtualride"].includes(sportType);
  }
  return ["ride", "mountainbikeride", "gravelride", "ebikeride"].includes(sportType);
}

function getXmlElements(parent, localName) {
  return Array.from(parent.getElementsByTagNameNS("*", localName));
}

function readGpsCoordinate(element, latitudeName, longitudeName) {
  const latitudeText = latitudeName === "lat"
    ? element.getAttribute("lat")
    : getXmlElements(element, latitudeName)[0]?.textContent;
  const longitudeText = longitudeName === "lon"
    ? element.getAttribute("lon")
    : getXmlElements(element, longitudeName)[0]?.textContent;
  if (!latitudeText?.trim() || !longitudeText?.trim()) return null;
  const latitude = Number(latitudeText);
  const longitude = Number(longitudeText);
  const coordinate = [latitude, longitude];
  return isValidRouteGeometry([coordinate, coordinate]) ? coordinate : null;
}

function parseActivityTrackFile(contents, extension) {
  if (/<!DOCTYPE/i.test(contents)) throw new Error("XML document types are not supported.");
  const document = new DOMParser().parseFromString(contents, "application/xml");
  if (Array.from(document.getElementsByTagName("*")).some(element => element.localName === "parsererror")) {
    throw new Error("The activity file is not valid XML.");
  }

  const gpxSegments = getXmlElements(document, "trkseg");
  const tracks = extension === "gpx"
    ? (gpxSegments.length ? gpxSegments : getXmlElements(document, "rte")).map(segment =>
      getXmlElements(segment, gpxSegments.length ? "trkpt" : "rtept")
        .map(point => readGpsCoordinate(point, "lat", "lon"))
        .filter(Boolean))
    : getXmlElements(document, "Track").map(track =>
      getXmlElements(track, "Trackpoint")
        .map(point => {
          const position = getXmlElements(point, "Position")[0];
          return position ? readGpsCoordinate(position, "LatitudeDegrees", "LongitudeDegrees") : null;
        })
        .filter(Boolean));
  const validTracks = tracks.filter(track => track.length > 1);
  const pointCount = validTracks.reduce((count, track) => count + track.length, 0);
  if (pointCount < 2) throw new Error("No GPS track points were found. Export a GPS-based activity as GPX or TCX.");
  if (pointCount > 250000) throw new Error("The activity has too many GPS points to import safely.");
  const sampleCount = validTracks.reduce((count, track) =>
    count + 1 + track.slice(1).reduce((samples, point, index) =>
      samples + Math.ceil(distanceMeters(track[index], point) / 20), 0), 0);
  if (sampleCount > 500000) throw new Error("The activity track is too large to match safely.");
  return validTracks;
}

async function hashActivityFile(contents) {
  if (!window.crypto?.subtle) throw new Error("Secure file deduplication requires OpenPace over HTTPS.");
  const digest = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(contents));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

let activityStoreQueue = Promise.resolve();
function queueActivityStoreUpdate(task) {
  const queued = activityStoreQueue.then(task, task);
  activityStoreQueue = queued.catch(() => {});
  return queued;
}

async function importActivityFiles(files, activityType) {
  if (!["Run", "Road", "MTB"].includes(activityType)) throw new Error("Choose an activity type.");
  if (routeGeometryLoadPromise) await routeGeometryLoadPromise;

  const countsValue = safeGet("openpace_heat_counts", {});
  const counts = countsValue && typeof countsValue === "object" && !Array.isArray(countsValue)
    ? { ...countsValue }
    : {};
  const importedHashes = new Set(Array.isArray(counts.importedActivityHashes)
    ? counts.importedActivityHashes.map(String)
    : []);
  const routeAdds = new Map();
  const errors = [];
  let importedCount = 0;
  let duplicateCount = 0;
  const sportType = activityType === "Run" ? "run" : activityType === "MTB" ? "mountainbikeride" : "ride";

  for (const file of files) {
    try {
      const extension = file.name.split(".").pop().toLowerCase();
      if (!["gpx", "tcx"].includes(extension)) throw new Error("Choose a GPX or TCX activity file.");
      if (file.size > 20 * 1024 * 1024) throw new Error("The file is larger than the 20 MB import limit.");
      const contents = await file.text();
      const hash = await hashActivityFile(contents);
      if (importedHashes.has(hash)) {
        duplicateCount++;
        continue;
      }

      const tracks = parseActivityTrackFile(contents, extension);
      const coordinates = tracks.flat();
      const bounds = getActivityBounds(coordinates);
      const referenceLatitude = (bounds.minLat + bounds.maxLat) / 2;
      const grid = getStravaActivityGrid(tracks, referenceLatitude);
      const activity = { sportType };
      routes
        .filter(route => route.mapCoords && isCompatibleStravaActivity(route, activity))
        .forEach(route => {
          if (getRouteCoverage(route, coordinates, bounds, grid) >= stravaRouteCoverageThreshold) {
            routeAdds.set(route.id, (routeAdds.get(route.id) || 0) + 1);
          }
        });
      importedHashes.add(hash);
      importedCount++;
    } catch (error) {
      errors.push(`${file.name}: ${error.message}`);
    }
  }

  if (!importedCount && errors.length) throw new Error(errors[0]);
  if (!importedCount) {
    return duplicateCount
      ? `Skipped ${duplicateCount} already imported file${duplicateCount === 1 ? "" : "s"}.`
      : "Choose one or more GPX or TCX activity files.";
  }

  let addedLogs = 0;
  routeAdds.forEach((amount, routeId) => {
    const storedCount = Number.isFinite(counts[routeId]) ? counts[routeId] : 0;
    counts[routeId] = storedCount + amount;
    addedLogs += amount;
  });
  counts.importedActivityHashes = [...importedHashes].slice(-10000);
  const loggedCountValue = safeGet("openpace_logged_count", 0);
  const loggedCount = Number.isFinite(loggedCountValue) ? loggedCountValue : 0;
  try {
    localStorage.setItem("openpace_heat_counts", JSON.stringify(counts));
    localStorage.setItem("openpace_logged_count", JSON.stringify(loggedCount + addedLogs));
  } catch (error) {
    console.error("Could not save imported activity logs", error);
    throw new Error("Could not save imported activity logs in this browser.");
  }

  routeAdds.forEach((amount, routeId) => {
    const route = routes.find(item => item.id === routeId);
    if (route) route.heatCount += amount;
  });
  if (addedLogs) {
    renderMapLayers();
    renderRouteCards();
    const selectedRoute = routes.find(route => route.id === selectedRouteId);
    if (selectedRoute) $("#route-detail").innerHTML = renderRouteDetail(selectedRoute);
  }
  const summary = `Imported ${importedCount} activity file${importedCount === 1 ? "" : "s"}; logged ${addedLogs} matching route${addedLogs === 1 ? "" : "s"}.`;
  const duplicateMessage = duplicateCount ? ` Skipped ${duplicateCount} duplicate file${duplicateCount === 1 ? "" : "s"}.` : "";
  const errorMessage = errors.length ? ` ${errors.length} file${errors.length === 1 ? " was" : "s were"} skipped: ${errors[0]}` : "";
  return `${summary}${duplicateMessage}${errorMessage}`;
}

function setStravaControls(configured, connected) {
  stravaConnected = connected;
  $("#strava-connect").disabled = !configured || connected;
  $("#strava-connect").classList.toggle("hidden", connected);
  $("#strava-sync").classList.toggle("hidden", !connected);
  $("#strava-disconnect").classList.toggle("hidden", !connected);
}

async function performStravaSync(quiet) {
  if (routeGeometryLoadPromise) await routeGeometryLoadPromise;
  const countsValue = safeGet("openpace_heat_counts", {});
  const counts = countsValue && typeof countsValue === "object" && !Array.isArray(countsValue)
    ? { ...countsValue }
    : {};
  const nowSeconds = Math.floor(Date.now() / 1000);
  const lastSyncAt = Number.isSafeInteger(counts.stravaLastSyncAt) ? counts.stravaLastSyncAt : 0;
  const after = Math.max(nowSeconds - 90 * 24 * 60 * 60, lastSyncAt ? lastSyncAt - 24 * 60 * 60 : 0);
  const activities = [];
  let page = 1;
  let hasMore = true;
  while (hasMore) {
    if (page > 10) throw new Error("More than 2,000 recent activities were found; sync again after the activity list has narrowed.");
    const response = await fetch(`/api/strava/activities?after=${after}&page=${page}`, { cache: "no-store" });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (response.status === 401) {
        setStravaControls(true, false);
        $("#strava-status").textContent = "Reconnect Strava to continue.";
      }
      throw new Error(result.error || `Strava sync failed (HTTP ${response.status}).`);
    }
    if (!Array.isArray(result.activities)) throw new Error("Strava returned an invalid activity list.");
    activities.push(...result.activities);
    hasMore = result.hasMore === true;
    page++;
  }

  const processedIds = new Set(Array.isArray(counts.stravaProcessedActivityIds)
    ? counts.stravaProcessedActivityIds.map(String)
    : []);
  const routeAdds = new Map();
  let newActivityCount = 0;
  let deferredActivityCount = 0;
  activities.forEach(activity => {
    const activityId = String(activity.id || "");
    if (!activityId || processedIds.has(activityId)) return;
    if (typeof activity.summaryPolyline !== "string" || !activity.summaryPolyline) {
      processedIds.add(activityId);
      newActivityCount++;
      return;
    }

    let activityCoords;
    try {
      activityCoords = decodePolyline(activity.summaryPolyline, 5);
    } catch (error) {
      console.warn(`Could not decode Strava activity ${activityId}`, error);
      processedIds.add(activityId);
      newActivityCount++;
      return;
    }
    if (!isValidRouteGeometry(activityCoords)) {
      processedIds.add(activityId);
      newActivityCount++;
      return;
    }
    const compatibleRoutes = routes.filter(route => isCompatibleStravaActivity(route, activity));
    if (compatibleRoutes.some(route => !route.mapCoords)) {
      deferredActivityCount++;
      return;
    }
    processedIds.add(activityId);
    newActivityCount++;
    const activityBounds = getActivityBounds(activityCoords);
    const referenceLatitude = (activityBounds.minLat + activityBounds.maxLat) / 2;
    const grid = getStravaActivityGrid([activityCoords], referenceLatitude);
    compatibleRoutes.forEach(route => {
      if (getRouteCoverage(route, activityCoords, activityBounds, grid) >= stravaRouteCoverageThreshold) {
        routeAdds.set(route.id, (routeAdds.get(route.id) || 0) + 1);
      }
    });
  });

  let addedLogs = 0;
  routeAdds.forEach((amount, routeId) => {
    const storedCount = Number.isFinite(counts[routeId]) ? counts[routeId] : 0;
    counts[routeId] = storedCount + amount;
    addedLogs += amount;
  });
  counts.stravaProcessedActivityIds = [...processedIds].slice(-10000);
  if (!deferredActivityCount) counts.stravaLastSyncAt = nowSeconds;
  try {
    localStorage.setItem("openpace_heat_counts", JSON.stringify(counts));
  } catch (error) {
    console.error("Could not save Strava sync history", error);
    throw new Error("Could not save Strava sync history in this browser.");
  }

  routeAdds.forEach((amount, routeId) => {
    const route = routes.find(item => item.id === routeId);
    if (route) route.heatCount += amount;
  });
  if (addedLogs) {
    const totalLogged = safeGet("openpace_logged_count", 0);
    safeSet("openpace_logged_count", (Number.isFinite(totalLogged) ? totalLogged : 0) + addedLogs);
    renderMapLayers();
    renderRouteCards();
    const selectedRoute = routes.find(route => route.id === selectedRouteId);
    if (selectedRoute) $("#route-detail").innerHTML = renderRouteDetail(selectedRoute);
  }

  const summary = addedLogs
    ? `Logged ${addedLogs} route${addedLogs === 1 ? "" : "s"} from ${newActivityCount} new Strava activit${newActivityCount === 1 ? "y" : "ies"}.`
    : `Checked ${activities.length} recent Strava activit${activities.length === 1 ? "y" : "ies"}; no new routes matched.`;
  const deferredMessage = deferredActivityCount
    ? ` ${deferredActivityCount} activit${deferredActivityCount === 1 ? "y was" : "ies were"} deferred and will be retried when route geometry is available.`
    : "";
  $("#strava-sync-status").textContent = `${summary}${deferredMessage}`;
  if (addedLogs && !quiet) showToast(summary);
}

function syncStravaActivities(quiet = false) {
  if (!stravaConnected) return Promise.resolve(false);
  if (stravaSyncPromise) return stravaSyncPromise;
  $("#strava-sync").disabled = true;
  $("#strava-sync").textContent = "Syncing…";
  $("#strava-sync-status").textContent = "Checking recent Strava activities against mapped routes…";
  stravaSyncPromise = queueActivityStoreUpdate(() => performStravaSync(quiet))
    .catch(error => {
      console.error("Could not sync Strava activities", error);
      $("#strava-sync-status").textContent = error.message;
      if (!quiet) showToast(error.message);
      return false;
    })
    .finally(() => {
      $("#strava-sync").disabled = false;
      $("#strava-sync").textContent = "Sync now";
      stravaSyncPromise = null;
    });
  return stravaSyncPromise;
}

async function initializeStravaIntegration() {
  const connectButton = $("#strava-connect");
  connectButton.addEventListener("click", () => {
    window.location.assign("/api/strava/connect");
  });
  $("#import-activity").addEventListener("click", () => $("#activity-files").click());
  $("#activity-files").addEventListener("change", async event => {
    const input = event.currentTarget;
    const files = Array.from(input.files || []);
    if (!files.length) return;
    const button = $("#import-activity");
    button.disabled = true;
    $("#strava-sync-status").textContent = "Matching activity files locally…";
    try {
      const message = await queueActivityStoreUpdate(() =>
        importActivityFiles(files, $("#activity-import-type").value));
      $("#strava-sync-status").textContent = message;
      if (message.includes("logged ")) showToast(message);
    } catch (error) {
      console.error("Could not import activity files", error);
      $("#strava-sync-status").textContent = error.message;
      showToast(error.message);
    } finally {
      input.value = "";
      button.disabled = false;
    }
  });
  $("#strava-sync").addEventListener("click", () => syncStravaActivities());
  $("#strava-disconnect").addEventListener("click", async () => {
    const button = $("#strava-disconnect");
    button.disabled = true;
    try {
      const response = await fetch("/api/strava/disconnect", { method: "POST" });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Could not disconnect Strava.");
      setStravaControls(true, false);
      $("#strava-status").textContent = "Disconnected";
      $("#strava-sync-status").textContent = "Strava session cleared. You can connect again at any time.";
    } catch (error) {
      console.error("Could not disconnect Strava", error);
      $("#strava-sync-status").textContent = error.message;
    } finally {
      button.disabled = false;
    }
  });

  const callbackResult = new URLSearchParams(window.location.search).get("strava");
  if (callbackResult) {
    const url = new URL(window.location.href);
    url.searchParams.delete("strava");
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
    if (callbackResult === "connected") showToast("Strava connected. Checking recent activities…");
    else if (callbackResult === "denied") showToast("Strava access was declined.");
    else if (callbackResult === "scope") showToast("Strava activity-read access is required to sync routes.");
    else showToast("Strava could not connect. Check the server configuration and try again.");
  }

  try {
    const response = await fetch("/api/strava/status", { cache: "no-store" });
    if (!response.ok) throw new Error("The Strava API server is not running.");
    const status = await response.json();
    setStravaControls(status.configured, status.connected);
    if (!status.configured) {
      $("#strava-status").textContent = "Server credentials not configured";
      $("#strava-sync-status").textContent = "Add STRAVA_CLIENT_ID and STRAVA_CLIENT_SECRET to the server environment before connecting.";
      return;
    }
    if (!status.connected) {
      $("#strava-status").textContent = "Not connected";
      $("#strava-sync-status").textContent = "Connect once to sync matching activities automatically.";
      return;
    }
    $("#strava-status").textContent = "Connected";
    await syncStravaActivities(true);
    window.addEventListener("focus", () => syncStravaActivities(true));
    window.setInterval(() => syncStravaActivities(true), 15 * 60 * 1000);
  } catch (error) {
    console.info("Strava sync is unavailable:", error.message);
    setStravaControls(false, false);
    $("#strava-status").textContent = "Automatic sync unavailable";
    $("#strava-sync-status").textContent = "Automatic sync needs a Strava developer app (subscription required) and a server. Export a GPX or TCX activity and import it below; no API key is needed.";
  }
}

function renderRouteDetail(route) {
  const [svg, min, max] = elevationChart(route.elevationProfile);
  const start = route.mapCoords?.[0] || route.coords[0];
  const activityClass = route.activity.toLowerCase();
  const source = Number.isInteger(route.sourceRelationId)
    ? `<p class="detail-source">Route geometry: <a href="https://www.openstreetmap.org/relation/${route.sourceRelationId}" target="_blank" rel="noopener noreferrer">OpenStreetMap relation ${route.sourceRelationId}</a> via Waymarked Trails${route.region ? ` · ${escapeHtml(route.region)}` : ""}</p>`
    : "";
  const submitAction = route.custom
    ? '<button id="submit-custom-route" class="button secondary" type="button">Submit to OpenPace</button>'
    : "";
  return `
    <button id="back-to-list" class="back-button" type="button">← Back to routes</button>
    <div class="detail-title-row">
      <h2>${escapeHtml(route.name)}</h2>
      <span class="heat-count">Your logs: ${route.heatCount}</span>
    </div>
    ${route.mappingFailed ? '<p class="route-map-warning">No line is shown because this route could not be matched to mapped paths.</p>' : ""}
    <div class="badges">
      <span class="badge activity ${activityClass}">${route.activity}</span>
      <span class="badge difficulty">${route.difficulty}</span>
    </div>
    <div class="stats-grid">
      <div class="stat-item"><strong>${Number(route.distanceMi).toFixed(1)}</strong><span>mi</span></div>
      <div class="stat-item"><strong>~${route.elevationFt}</strong><span>ft gain</span></div>
      <div class="stat-item"><strong>${route.estTime}</strong><span>estimate</span></div>
      <div class="stat-item"><strong>${route.surface}</strong><span>surface</span></div>
    </div>
    <div class="elevation-chart">
      ${svg}
      <div class="chart-labels"><span>${min} ft</span><span>${route.estimatedElevation ? "Estimated elevation profile" : "Elevation profile"}</span><span>${max} ft</span></div>
    </div>
    ${source}
    <div class="info-grid">
      ${detailInfo("Lighting", route.notes.lighting)}
      ${detailInfo("Water / Restrooms", route.notes.waterRestrooms)}
      ${detailInfo("Best Time", route.notes.bestTime)}
      ${detailInfo("Beginner Friendliness", route.notes.beginnerTip)}
    </div>
    <div class="detail-actions">
      <button id="log-route" class="button primary" type="button">Log This Route</button>
      <a class="button secondary" href="https://www.openstreetmap.org/?mlat=${start[0]}&amp;mlon=${start[1]}#map=16/${start[0]}/${start[1]}" target="_blank" rel="noopener noreferrer">View Start on Map</a>
      ${submitAction}
    </div>
  `;
}

function detailInfo(label, value) {
  return `<div class="info-item"><span>${label}</span><strong>${escapeHtml(value)}</strong></div>`;
}

function elevationChart(values) {
  const width = 300, height = 130, pad = 8;
  const min = Math.min(...values), max = Math.max(...values);
  const range = max - min || 1;
  const step = (width - pad * 2) / (values.length - 1);
  const points = values.map((value, index) => {
    const x = pad + index * step;
    const y = height - pad - ((value - min) / range) * (height - pad * 2);
    return [x, y];
  });
  const line = points.map(point => point.join(",")).join(" ");
  const area = `${pad},${height} ${line} ${width-pad},${height}`;
  const id = `grad-${Math.random().toString(36).slice(2)}`;
  return [`<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Elevation profile">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fdba74" stop-opacity=".85"/><stop offset="100%" stop-color="#fff7ed" stop-opacity=".3"/></linearGradient></defs>
    <polygon points="${area}" fill="url(#${id})"/><polyline points="${line}" fill="none" stroke="#f97316" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`, min, max];
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function switchTab(tabName) {
  $$(".tab").forEach(tab => tab.classList.toggle("active", tab.dataset.tab === tabName));
  $$(".view").forEach(view => view.classList.remove("active"));
  const view = $(`#${tabName}-view`);
  if (view) view.classList.add("active");
  if (tabName === "training") updateTrainingView();
  if (tabName === "routes") setTimeout(() => {
    if (!map) return;
    map.invalidateSize();
    renderMapLayers();
    if (!selectedRouteId) fitRouteBounds(getFilteredRoutes());
  }, 60);
  if (tabName !== "training") clearTimer();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

$$("[data-tab]").forEach(button => button.addEventListener("click", () => switchTab(button.dataset.tab)));

$$('[data-filter="activity"]').forEach(button => button.addEventListener("click", () => {
  activityFilter = button.dataset.value;
  $$('[data-filter="activity"]').forEach(item => item.classList.toggle("active", item === button));
  selectedRouteId = null;
  $("#route-detail").classList.add("hidden");
  $("#sidebar-list").classList.remove("hidden");
  renderRouteCards();
  renderMapLayers();
  fitRouteBounds(getFilteredRoutes());
}));
$$('[data-filter="difficulty"]').forEach(button => button.addEventListener("click", () => {
  difficultyFilter = button.dataset.value;
  $$('[data-filter="difficulty"]').forEach(item => item.classList.toggle("active", item === button));
  selectedRouteId = null;
  $("#route-detail").classList.add("hidden");
  $("#sidebar-list").classList.remove("hidden");
  renderRouteCards();
  renderMapLayers();
  fitRouteBounds(getFilteredRoutes());
}));
$("#heat-toggle").addEventListener("change", event => {
  heatVisible = event.target.checked;
  renderMapLayers();
});
$("#reset-view").addEventListener("click", () => fitRouteBounds(getFilteredRoutes()));
$("#near-me").addEventListener("click", () => {
  if (!navigator.geolocation) { showToast("Location is not available in this browser"); return; }
  navigator.geolocation.getCurrentPosition(
    position => {
      const location = [position.coords.latitude, position.coords.longitude];
      map.flyTo(location, 13, { duration: 1 });
      if (locationMarker) map.removeLayer(locationMarker);
      locationMarker = L.circleMarker(location, {
        radius: 7, color: "#ffffff", weight: 2, fillColor: "#0f172a", fillOpacity: 1
      }).addTo(map);
      showToast("Showing your approximate location");
    },
    () => showToast("Location unavailable · Showing Bay Area routes"),
    { enableHighAccuracy: false, timeout: 8000 }
  );
});

$("#suggest-route").addEventListener("click", () => {
  pendingPin = null;
  previewMarkers.forEach(marker => map.removeLayer(marker));
  previewMarkers = [];
  pinMode = true;
  $("#pin-banner span").textContent = "Click the map to set the route start point";
  $("#pin-banner").classList.remove("hidden");
  $("#map").classList.add("crosshair");
  showToast("Choose a start point, then an end point");
});
$("#cancel-pin").addEventListener("click", cancelPinMode);
function cancelPinMode() {
  pinMode = false;
  $("#pin-banner").classList.add("hidden");
  $("#map").classList.remove("crosshair");
  pendingPin = null;
  previewMarkers.forEach(marker => map.removeLayer(marker));
  previewMarkers = [];
}
let submitRoutePopup = null;
function suggestionFormIsValid() {
  const form = $("#suggest-form");
  if (!form.reportValidity()) return false;
  const name = form.elements.namedItem("name");
  const tip = form.elements.namedItem("tip");
  if (!name.value.trim()) {
    name.setCustomValidity("Enter a route name.");
    form.reportValidity();
    name.setCustomValidity("");
    return false;
  }
  if (!tip.value.trim()) {
    tip.setCustomValidity("Enter a safety or access tip.");
    form.reportValidity();
    tip.setCustomValidity("");
    return false;
  }
  return true;
}
function suggestionFormIsSubmitting() {
  return $$("#suggest-form button[type='submit']").some(button => button.disabled);
}
$("#submit-route").addEventListener("click", () => {
  if (!suggestionFormIsValid()) return;
  if (!pendingPin || pendingPin.length !== 2) {
    showToast("Choose a start and end point on the map first.");
    return;
  }
  if (getGitHubRepoPath()) {
    // Reserve a tab in the click gesture; route matching must finish before the issue URL is complete.
    submitRoutePopup = reserveSubmissionWindow();
  }
});
$("#close-modal").addEventListener("click", () => {
  if (suggestionFormIsSubmitting()) return;
  if (submitRoutePopup && !submitRoutePopup.closed) submitRoutePopup.close();
  submitRoutePopup = null;
  $("#suggest-modal").classList.add("hidden");
  cancelPinMode();
});
$("#suggest-modal").addEventListener("click", event => {
  if (event.target === $("#suggest-modal") && !suggestionFormIsSubmitting()) {
    if (submitRoutePopup && !submitRoutePopup.closed) submitRoutePopup.close();
    submitRoutePopup = null;
    $("#suggest-modal").classList.add("hidden");
    cancelPinMode();
  }
});
$("#suggest-form").addEventListener("submit", async event => {
  event.preventDefault();
  if (!suggestionFormIsValid()) return;
  if (!pendingPin || pendingPin.length !== 2) {
    showToast("Choose a start and end point on the map first.");
    return;
  }
  const formElement = event.currentTarget;
  const form = new FormData(formElement);
  const submitToOpenPace = event.submitter?.id === "submit-route";
  const popup = submitToOpenPace ? submitRoutePopup : null;
  submitRoutePopup = null;
  const elevation = Number(form.get("elevation")) || 0;
  const activity = form.get("activity");
  const profile = Array.from({ length: 12 }, (_, index) =>
    Math.round(elevation * (0.08 + 0.92 * index / 11))
  );
  const customRoute = {
    id: `custom-${Date.now()}`,
    name: form.get("name").trim(),
    activity,
    difficulty: form.get("difficulty"),
    distanceMi: 0.1,
    elevationFt: elevation,
    estTime: "Matching mapped route",
    surface: form.get("surface"),
    elevationProfile: profile,
    heatCount: 0,
    coords: pendingPin,
    notes: {
      lighting: "Check current conditions before traveling",
      waterRestrooms: "Confirm access nearby",
      bestTime: "Daylight hours",
      beginnerTip: form.get("tip").trim()
    },
    custom: true
  };
  const submitButtons = $$("button[type='submit']", formElement);
  submitButtons.forEach(button => { button.disabled = true; });
  $("#save-route").textContent = "Matching mapped route…";
  $("#submit-route").textContent = "Matching mapped route…";
  $("#close-modal").disabled = true;
  const mapped = await loadRouteGeometry(customRoute, false);
  submitButtons.forEach(button => { button.disabled = false; });
  $("#save-route").textContent = "Save to My Map";
  $("#submit-route").textContent = "Save & Submit to OpenPace";
  $("#close-modal").disabled = false;
  if (!mapped) {
    if (popup && !popup.closed) popup.close();
    showToast("The routing service couldn't match both points; retry or choose points closer to a street or trail");
    return;
  }

  routes.push(customRoute);
  const customs = routes.filter(route => route.custom).map(({ mapCoords, ...route }) => route);
  safeSet("openpace_custom_routes", customs);
  activityFilter = "All";
  difficultyFilter = "All";
  $$('[data-filter="activity"]').forEach(item => item.classList.toggle("active", item.dataset.value === "All"));
  $$('[data-filter="difficulty"]').forEach(item => item.classList.toggle("active", item.dataset.value === "All"));
  $("#suggest-modal").classList.add("hidden");
  formElement.reset();
  cancelPinMode();
  renderRouteCards();
  renderMapLayers();
  selectRoute(customRoute.id);
  showToast("Route matched to mapped paths and added");
  if (submitToOpenPace) {
    await shareCustomRoute(customRoute, popup, Boolean(getGitHubRepoPath()));
  }
});

const workoutLibrary = {
  "Full Body": [
    ["March in place", "Lift each knee comfortably, keeping a tall posture."],
    ["Squats", "Sit hips back, keep knees tracking over toes."],
    ["Wall push-ups", "Keep elbows at roughly 45 degrees from the torso."],
    ["Glute bridges", "Press through heels and keep ribs gently down."]
  ],
  "Runner Legs & Core": [
    ["Warm-up march", "Move easily and build your step rhythm."],
    ["Reverse lunges", "Step back softly and keep the front knee stable."],
    ["Standing knee drives", "Brace the center and avoid leaning backward."],
    ["Calf raises", "Rise slowly and lower with control."],
    ["Dead bugs", "Move opposite limbs slowly without arching your back."]
  ],
  "Road Bike Posture & Hips": [
    ["Shoulder rolls", "Release tension while keeping ribs stacked."],
    ["Hip flexor stretch", "Keep hips forward and lower ribs controlled."],
    ["Glute bridges", "Squeeze gently at the top without overextending."],
    ["Supported split stance", "Shift forward and backward for 45 seconds per side."]
  ],
  "MTB Balance & Upper Body": [
    ["Standing balance", "Keep a soft knee and look ahead."],
    ["Incline push-ups", "Use a sturdy wall or counter for upper-body work."],
    ["Hip hinge", "Reach back with hips and maintain a long spine."],
    ["Alternating reach", "Stay tall and keep feet planted for balance."]
  ]
};
let workoutSelections = {
  goal: "Indoor No-Gym Backup",
  focus: "Full Body",
  space: "Small Room (6x6 ft)",
  duration: "5",
  level: "beginner"
};
const savedTrainingProfile = safeGet("openpace_training_profile", null);
const validTrainingOptions = {
  goal: ["Indoor No-Gym Backup", "Pre-Route Warmup", "Post-Route Mobility & Recovery"],
  focus: Object.keys(workoutLibrary),
  space: ["Small Room (6x6 ft)", "Seated / Low-Impact"],
  duration: ["5", "15", "25"],
  level: ["beginner", "steady", "advanced"]
};
const hasSavedTrainingProfile = savedTrainingProfile &&
  Object.entries(validTrainingOptions).every(([key, values]) => values.includes(savedTrainingProfile[key]));
if (hasSavedTrainingProfile) workoutSelections = { ...workoutSelections, ...savedTrainingProfile };
let hasTrainingProfile = Boolean(hasSavedTrainingProfile);
let exerciseIndex = 0;
let timerSeconds = 30;
let timerRemaining = 30;
let sessionRemainingSeconds = Number(workoutSelections.duration) * 60;
let timerInterval = null;

function updateTrainingView() {
  $("#training-onboarding").classList.toggle("hidden", hasTrainingProfile);
  $("#training-content").classList.toggle("hidden", !hasTrainingProfile);
}

function openTrainingOnboarding() {
  clearTimer();
  const form = $("#training-form");
  Object.entries(workoutSelections).forEach(([key, value]) => {
    form.elements.namedItem(key).value = value;
  });
  $("#cancel-training-edit").classList.toggle("hidden", !hasTrainingProfile);
  hasTrainingProfile = false;
  updateTrainingView();
}

function syncWorkoutSelectors() {
  $$(".selector-row").forEach(row => {
    const key = row.dataset.selector;
    $$("button", row).forEach(button => {
      button.classList.toggle("active", button.dataset.value === workoutSelections[key]);
    });
  });
}

function clearTimer() {
  if (timerInterval) clearInterval(timerInterval);
  timerInterval = null;
}

function getWorkout() {
  let exercises = [...workoutLibrary[workoutSelections.focus]];
  if (workoutSelections.goal === "Post-Route Mobility & Recovery") {
    exercises = [
      ["Easy march", "Settle your breathing and let your shoulders drop."],
      ["Hip flexor stretch", "Hold gently on each side without bouncing."],
      ["Calf stretch", "Keep the back heel down and lean forward slowly."],
      ["Cross-body shoulder reach", "Release riding or running tension."]
    ];
  } else if (workoutSelections.goal === "Pre-Route Warmup") {
    exercises = [
      ["Easy march", "Gradually raise your body temperature."],
      ["Leg swings", "Hold a stable surface and swing gently."],
      ["Walking lunges", "Use a small range and keep a controlled pace."],
      ["Arm circles", "Prepare shoulders with small, then larger circles."]
    ];
  }
  if (workoutSelections.space === "Seated / Low-Impact") {
    exercises = [
      ["Seated march", "Sit tall and alternate lifting one foot at a time."],
      ["Seated heel raises", "Lift and lower heels slowly."],
      ["Seated knee extensions", "Straighten one leg, pause, and alternate."],
      ["Seated reach", "Rotate gently through the upper back."]
    ];
  }
  const duration = Number(workoutSelections.duration);
  if (duration >= 15 && exercises.length < 6) {
    exercises = exercises.concat([
      ["Side steps", "Stay quiet through the feet and keep your knees soft."],
      ["Gentle torso rotation", "Move through a comfortable range."]
    ]);
  }
  if (duration >= 25 && exercises.length < 8) {
    exercises = exercises.concat([
      ["Bird dogs", "Extend opposite arm and leg while keeping hips level."],
      ["Slow mountain climbers", "Use a counter or floor and move at your own pace."]
    ]);
  }
  return exercises;
}

function renderWorkout(resetTimer = true) {
  const exercises = getWorkout();
  exerciseIndex = Math.min(exerciseIndex, exercises.length - 1);
  $("#workout-title").textContent = workoutSelections.goal === "Pre-Route Warmup"
    ? "Pre-Route Warmup"
    : workoutSelections.goal === "Post-Route Mobility & Recovery"
      ? "Mobility & Recovery"
      : `${workoutSelections.focus}`;
  $("#exercise-count").textContent = `${exercises.length} exercises`;
  const pace = { beginner: "Beginner", steady: "Steady", advanced: "Advanced" }[workoutSelections.level];
  const space = workoutSelections.space === "Seated / Low-Impact" ? "Seated / low-impact" : "Small space";
  $("#workout-summary").textContent = `${workoutSelections.duration} min · ${pace} pace · ${space}`;
  $("#exercise-list").innerHTML = exercises.map((exercise, index) => `
    <li class="exercise-item ${index === exerciseIndex ? "active" : ""}">
      <span class="exercise-number">${index + 1}</span>
      <div><h3>${escapeHtml(exercise[0])}</h3><p>${escapeHtml(exercise[1])}</p></div>
    </li>
  `).join("");
  $("#current-exercise").textContent = exercises[exerciseIndex][0];
  if (resetTimer) resetTimerOnly();
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2,"0")}:${String(secs).padStart(2,"0")}`;
}
function resetTimerOnly() {
  clearTimer();
  sessionRemainingSeconds = Number(workoutSelections.duration) * 60;
  setExerciseTimer();
}
function setExerciseTimer() {
  const intervalSeconds = { beginner: 20, steady: 30, advanced: 40 }[workoutSelections.level] || 30;
  timerSeconds = Math.min(intervalSeconds, sessionRemainingSeconds);
  timerRemaining = timerSeconds;
  updateTimer();
}
function updateTimer() {
  $("#timer-display").textContent = formatTime(timerRemaining);
  $("#timer-progress").style.width = `${((timerSeconds - timerRemaining) / timerSeconds) * 100}%`;
  $("#session-remaining").textContent = `${formatTime(sessionRemainingSeconds)} session time left`;
}
function startTimer() {
  if (timerInterval) return;
  if (sessionRemainingSeconds <= 0) resetTimerOnly();
  if (timerRemaining <= 0) setExerciseTimer();
  timerInterval = setInterval(() => {
    timerRemaining -= 1;
    sessionRemainingSeconds -= 1;
    updateTimer();
    if (sessionRemainingSeconds <= 0) {
      clearTimer();
      timerRemaining = 0;
      updateTimer();
      showToast("Workout time reached · Complete your session to log activity");
    } else if (timerRemaining <= 0) {
      clearTimer();
      exerciseIndex = (exerciseIndex + 1) % getWorkout().length;
      renderWorkout(false);
      setExerciseTimer();
      startTimer();
    }
  }, 1000);
}
function nextExercise() {
  clearTimer();
  if (sessionRemainingSeconds <= 0) return;
  const exercises = getWorkout();
  exerciseIndex = (exerciseIndex + 1) % exercises.length;
  renderWorkout(false);
  setExerciseTimer();
}

$("#timer-play").addEventListener("click", startTimer);
$("#timer-pause").addEventListener("click", clearTimer);
$("#timer-reset").addEventListener("click", resetTimerOnly);
$("#timer-next").addEventListener("click", nextExercise);

$$(".selector-row").forEach(row => {
  $$("button", row).forEach(button => button.addEventListener("click", () => {
    $$("button", row).forEach(item => item.classList.toggle("active", item === button));
    workoutSelections[row.dataset.selector] = button.dataset.value;
    exerciseIndex = 0;
    clearTimer();
    renderWorkout(true);
  }));
});

$("#training-form").addEventListener("submit", event => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const profile = Object.fromEntries(formData.entries());
  if (!Object.entries(validTrainingOptions).every(([key, values]) => values.includes(profile[key]))) {
    showToast("Please choose an option for each question");
    return;
  }

  workoutSelections = profile;
  hasTrainingProfile = true;
  try {
    localStorage.setItem("openpace_training_profile", JSON.stringify(workoutSelections));
  } catch (error) {
    console.error("Could not save workout preferences", error);
    showToast("Preferences couldn't be saved · They'll last until you close this page");
  }
  updateTrainingView();
  syncWorkoutSelectors();
  exerciseIndex = 0;
  renderWorkout(true);
});

$("#edit-training-profile").addEventListener("click", openTrainingOnboarding);
$("#cancel-training-edit").addEventListener("click", () => {
  hasTrainingProfile = true;
  updateTrainingView();
});

$("#complete-session").addEventListener("click", () => {
  clearTimer();
  let days = Number(safeGet("openpace_days_active", 0));
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const lastDate = safeGet("openpace_last_active_date", "");
  if (lastDate !== today) {
    days += 1;
    safeSet("openpace_last_active_date", today);
  }
  safeSet("openpace_days_active", days);
  $("#days-active").textContent = days;
  showToast(lastDate === today ? "Today is already counted" : "Session complete · Active day logged");
});

function updateDaysActive() {
  $("#days-active").textContent = Number(safeGet("openpace_days_active", 0));
}

$$("[data-training-view]").forEach(button => button.addEventListener("click", () => {
  $$("[data-training-view]").forEach(item => item.classList.toggle("active", item === button));
  clearTimer();
  const plans = button.dataset.trainingView === "plans";
  $("#quick-workouts").classList.toggle("hidden", plans);
  $("#starter-plans").classList.toggle("hidden", !plans);
  if (!plans) renderWorkout(true);
}));

const starterPlans = [
  {
    id: "5k",
    name: "First 5K Run",
    activity: "Run",
    focus: "Runner Legs & Core",
    weeks: [
      ["Walk 20 min", "Walk/run 1 min / 2 min × 6", "Easy walk 25 min"],
      ["Walk/run 2 min / 2 min × 6", "Easy walk 30 min", "Walk/run 3 min / 2 min × 5"],
      ["Walk/run 4 min / 2 min × 5", "Easy 30 min walk/run", "Continuous 20 min walk/run"],
      ["Easy 25 min walk/run", "Walk/run 25 min", "Complete an easy 5K"]
    ]
  },
  {
    id: "10mile",
    name: "First 10-Mile Road Ride",
    activity: "Road",
    focus: "Road Bike Posture & Hips",
    weeks: [
      ["Fit check & 20 min easy ride", "Cadence drills: 5 × 2 min", "Comfort ride 5 miles"],
      ["Easy ride 7 miles", "One hour with cadence resets", "Confidence ride 8 miles"],
      ["Rolling 8-mile ride", "Cadence/pace intervals × 5", "Easy 9-mile ride"],
      ["10-mile route plan", "Recovery spin 30 min", "Complete a supported 10-mile ride"]
    ]
  },
  {
    id: "mtb",
    name: "Beginner MTB Trail Readiness",
    activity: "MTB",
    focus: "MTB Balance & Upper Body",
    weeks: [
      ["Balance: 5 min standing drills", "Braking practice in a flat area", "Easy 3-mile singletrack"],
      ["Slow-speed turns × 8", "Short descent control practice", "Easy 4-mile mixed trail"],
      ["Climbing position 5 × 3 min", "Roll over small obstacles", "Moderate 5-mile trail ride"],
      ["Trail-readiness checklist", "Recovery balance session", "Supported 6-mile MTB ride"]
    ]
  },
  {
    id: "habit",
    name: "Daily 10-Min Home Habit",
    activity: "Run",
    focus: "Full Body",
    weeks: [
      ["10-min full-body circuit", "10-min seated mobility", "10-min low-impact cardio"],
      ["10-min legs & core", "10-min upper-body posture", "10-min gentle recovery"],
      ["10-min balance practice", "10-min full-body circuit", "10-min easy mobility"],
      ["10-min strongest circuit", "10-min recovery flow", "10-min consistency workout"]
    ]
  }
];
let activePlanId = starterPlans[0].id;

function planStorageKey() { return `openpace_plan_${activePlanId}`; }
function getPlanCompleted() {
  const value = safeGet(planStorageKey(), []);
  return Array.isArray(value) ? value : [];
}
function renderPlanPills() {
  $("#plan-pills").innerHTML = starterPlans.map(plan =>
    `<button class="pill ${plan.id === activePlanId ? "active" : ""}" type="button" data-plan="${plan.id}">${plan.name}</button>`
  ).join("");
  $$("[data-plan]").forEach(button => button.addEventListener("click", () => {
    activePlanId = button.dataset.plan;
    renderPlanPills();
    renderPlan();
  }));
}
function renderPlan() {
  const plan = starterPlans.find(item => item.id === activePlanId);
  const completed = getPlanCompleted();
  $("#plan-progress-label").textContent = `${completed.length} of 12 sessions completed`;
  $("#plan-progress").style.width = `${completed.length / 12 * 100}%`;
  $("#plan-weeks").innerHTML = plan.weeks.map((sessions, weekIndex) => `
    <section class="week-card">
      <h3>Week ${weekIndex + 1}</h3>
      ${sessions.map((session, sessionIndex) => {
        const key = `${weekIndex}-${sessionIndex}`;
        return `<div class="session-check">
          <input type="checkbox" id="session-${weekIndex}-${sessionIndex}" data-session="${key}" ${completed.includes(key) ? "checked" : ""}>
          <label for="session-${weekIndex}-${sessionIndex}">${escapeHtml(session)}</label>
        </div>`;
      }).join("")}
    </section>
  `).join("");
  $$("[data-session]", $("#plan-weeks")).forEach(input => input.addEventListener("change", () => {
    let keys = getPlanCompleted();
    if (input.checked) {
      if (!keys.includes(input.dataset.session)) keys.push(input.dataset.session);
    } else {
      keys = keys.filter(key => key !== input.dataset.session);
    }
    safeSet(planStorageKey(), keys);
    renderPlan();
  }));
}

$("#find-easy-route").addEventListener("click", () => {
  const plan = starterPlans.find(item => item.id === activePlanId);
  activityFilter = plan.activity;
  difficultyFilter = "Easy";
  $$('[data-filter="activity"]').forEach(item => item.classList.toggle("active", item.dataset.value === activityFilter));
  $$('[data-filter="difficulty"]').forEach(item => item.classList.toggle("active", item.dataset.value === difficultyFilter));
  selectedRouteId = null;
  $("#route-detail").classList.add("hidden");
  $("#sidebar-list").classList.remove("hidden");
  renderRouteCards();
  renderMapLayers();
  switchTab("routes");
});
$("#open-warmup").addEventListener("click", () => {
  const plan = starterPlans.find(item => item.id === activePlanId);
  workoutSelections.goal = "Pre-Route Warmup";
  workoutSelections.focus = plan.focus;
  switchTab("training");
  $$("[data-training-view]").forEach(item => item.classList.toggle("active", item.dataset.trainingView === "quick"));
  $("#quick-workouts").classList.remove("hidden");
  $("#starter-plans").classList.add("hidden");
  $$(".selector-row").forEach(row => {
    $$("button", row).forEach(button => {
      const key = row.dataset.selector;
      button.classList.toggle("active", button.dataset.value === workoutSelections[key]);
    });
  });
  clearTimer();
  exerciseIndex = 0;
  renderWorkout(true);
});

let deferredInstallPrompt = null;
function isInstalledStandalone() {
  return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
}
function closeInstallInstructions() {
  $("#install-modal").classList.add("hidden");
}
function initializeInstallExperience() {
  const installButton = $("#install-app");
  const installModal = $("#install-modal");
  installButton.addEventListener("click", async () => {
    if (!deferredInstallPrompt) {
      installModal.classList.remove("hidden");
      return;
    }
    const promptEvent = deferredInstallPrompt;
    deferredInstallPrompt = null;
    try {
      await promptEvent.prompt();
      await promptEvent.userChoice;
    } catch (error) {
      console.info("Native app installation prompt is unavailable:", error.message);
      installModal.classList.remove("hidden");
    }
  });
  $("#close-install-modal").addEventListener("click", closeInstallInstructions);
  installModal.addEventListener("click", event => {
    if (event.target === installModal) closeInstallInstructions();
  });
  window.addEventListener("keydown", event => {
    if (event.key === "Escape" && !installModal.classList.contains("hidden")) {
      closeInstallInstructions();
    }
  });
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    deferredInstallPrompt = event;
  });
  window.addEventListener("appinstalled", () => {
    installButton.classList.add("hidden");
    deferredInstallPrompt = null;
  });
  if (isInstalledStandalone()) installButton.classList.add("hidden");
}

initMap();
initializeStravaIntegration();
initializeInstallExperience();
updateDaysActive();
renderWorkout(true);
renderPlanPills();
renderPlan();
