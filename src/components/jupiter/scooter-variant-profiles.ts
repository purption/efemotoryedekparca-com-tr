// Visual proportions and trim from the Efe Motor catalogue photographs. The
// scale factors describe the artwork, not dimensions for parts compatibility.
export type ScooterStyle = "classic" | "bubble" | "city" | "tall" | "sport" | "touring";
type Lamp = "round" | "square" | "diamond" | "wing" | "shield" | "swept" | "twin" | "projector" | "split";
type Trim = {
  contrast?: number;
  saddle?: number;
  stripe?: number;
  grille?: "blade" | "vents" | "shield" | "mesh";
  rack?: "box" | "carrier" | "rest";
  bumper?: boolean;
  multispoke?: boolean;
  mirrors?: "paint" | "chrome";
  visor?: boolean;
};

function profile(style: ScooterStyle, lamp: Lamp, colour: number, length: number, wheel: number, trim: Trim = {}) {
  const vintage = style === "classic" || style === "bubble";
  const sport = style === "sport" || style === "touring";
  return { ...trim, style, lamp, colour, length, wheel, vintage, sport };
}

export type ScooterProfile = ReturnType<typeof profile>;

export const scooterProfiles: Record<string, ScooterProfile> = {
  "mondial-turismo": profile("bubble", "round", 0xc0c5ca, .975, .95, { saddle: 0x51352a, mirrors: "chrome", grille: "blade", rack: "carrier", multispoke: true }),
  "mondial-wing": profile("classic", "round", 0xcc1419, .99, 1, { contrast: 0x212328, grille: "vents", rack: "carrier", multispoke: true }),
  "mondial-revival": profile("classic", "square", 0x9ed7e7, .959, .94, { contrast: 0xeeeeda, grille: "blade", multispoke: true }),
  "mondial-ritmica": profile("city", "shield", 0xa4141c, .983, .94, { contrast: 0x67686b, rack: "carrier" }),
  "mondial-fury": profile("tall", "shield", 0xf1efec, 1.02, 1.065, { contrast: 0xcccac3, bumper: true, rack: "carrier" }),
  "mondial-loyal": profile("city", "diamond", 0x0a72c5, .956, .94, { contrast: 0x222528, stripe: 0x007cea, grille: "shield" }),
  "mondial-mash": profile("sport", "swept", 0xe2e7ea, .98, .962, { stripe: 0xd62a20, grille: "mesh" }),
  "mondial-beestreet": profile("classic", "round", 0x71757c, .938, .962, { contrast: 0x1d2024, grille: "shield", rack: "carrier" }),
  "mondial-lavinia": profile("sport", "split", 0xe8e8e8, .992, 1.024, { contrast: 0xf8f8f8 }),
  "mondial-nt-turkuaz": profile("city", "shield", 0x263f59, .981, .973, { contrast: 0x85878a }),
  "mondial-hs": profile("sport", "shield", 0xd95314, .956, .921, { saddle: 0xcd5a18, mirrors: "paint", contrast: 0x86898e }),
  "mondial-rs": profile("sport", "swept", 0x15171a, .98, .98, { contrast: 0xc0c9d0, stripe: 0xb8c1cb, mirrors: "chrome" }),
  "mondial-rt": profile("sport", "shield", 0xc31c21, .985, .948, { contrast: 0x17191b, visor: true }),
  "mondial-znu": profile("bubble", "round", 0x586f93, .964, .943, { contrast: 0xeae5d4, saddle: 0xe2d3b0, mirrors: "chrome", grille: "shield", rack: "carrier" }),
  "mondial-znx": profile("classic", "round", 0x8c0e21, .96, .96, { contrast: 0xb3bdc6, grille: "mesh", mirrors: "paint" }),
  "mondial-eagle": profile("sport", "projector", 0xeaeef1, .96, .947, { contrast: 0x303136, stripe: 0xb30c10 }),
  "mondial-tab": profile("classic", "square", 0x555659, .982, .976, { contrast: 0x2f3032, stripe: 0xd71b24, grille: "mesh" }),
  "kuba-bluebird": profile("classic", "square", 0x262729, .948, .936, { saddle: 0x89182b, grille: "vents", multispoke: true, rack: "carrier" }),
  "kuba-blueberry": profile("classic", "round", 0x9a694e, .96, .965, { grille: "vents", contrast: 0x19191a, multispoke: true, rack: "carrier" }),
  "kuba-space": profile("sport", "split", 0x505b64, .953, .915, { visor: true, contrast: 0x34373c }),
  "kuba-twister": profile("bubble", "round", 0xc81222, .93, .91, { mirrors: "paint", grille: "vents", rack: "carrier" }),
  "kuba-trendy": profile("bubble", "projector", 0xd2d9de, .942, .918, { mirrors: "chrome", grille: "shield", rack: "rest", multispoke: true }),
  "kuba-fighter": profile("city", "swept", 0x191b1e, .948, .929, { contrast: 0xb9a97d, stripe: 0xc8b47d, bumper: true, rack: "carrier" }),
  "kuba-valentino": profile("tall", "shield", 0xe5e3e4, .991, 1.02, { bumper: true, contrast: 0x33343a, rack: "carrier" }),
  "kuba-city-go": profile("classic", "diamond", 0xe2e9f0, .935, .91, { grille: "vents", rack: "carrier" }),
  "kuba-newton": profile("city", "shield", 0xc6121d, .992, .967, { bumper: true, contrast: 0x222528, rack: "carrier" }),
  "kuba-vn50-pro": profile("tall", "shield", 0xe6e8e7, 1.022, 1.051, { bumper: true, contrast: 0x272a2d }),
  "rks-spontini": profile("tall", "shield", 0xc5c8cd, 1.026, 1.061, { bumper: true, contrast: 0x494e53, rack: "carrier" }),
  "rks-blazer": profile("sport", "split", 0x373a3e, .985, .966, { bumper: true, stripe: 0x9c1824 }),
  "rks-newlight": profile("touring", "split", 0x226476, 1.052, 1.01, { rack: "box", stripe: 0xadd2d7 }),
  "rks-azure": profile("bubble", "round", 0xedeff0, .953, .939, { grille: "mesh", mirrors: "chrome", multispoke: true }),
  "rks-bitter": profile("classic", "square", 0x95d5f5, .955, .937, { mirrors: "paint", grille: "blade", multispoke: true, bumper: true }),
  "rks-siesta": profile("bubble", "round", 0x3b3f48, .976, .958, { mirrors: "chrome", grille: "blade", multispoke: true, rack: "carrier" }),
  "rks-rico": profile("sport", "square", 0xf2f2f0, .929, .903, { stripe: 0xd42d22, contrast: 0x333438 }),
  "rks-pollo": profile("bubble", "projector", 0x95b0ff, .908, .909, { mirrors: "paint" }),
  "rks-bolero": profile("sport", "split", 0xf7bc0a, .975, .944, { contrast: 0x2b2b2d, visor: true }),
  "rks-dark-blue": profile("bubble", "round", 0x555e77, .963, .947, { saddle: 0xaa5244, mirrors: "chrome", grille: "shield", multispoke: true, rack: "carrier" }),
  "tvs-wego": profile("tall", "diamond", 0x393938, 1, 1.013, { stripe: 0xcf2029, grille: "mesh", visor: true }),
  "tvs-ntorq": profile("sport", "projector", 0xe91b26, 1.033, 1.035, { contrast: 0x252932, stripe: 0xbfc3c7, visor: true }),
  "honda-pcx": profile("touring", "swept", 0xe9ecee, 1.092, 1.078, { contrast: 0x282a2d }),
  "honda-dio": profile("tall", "swept", 0x11376b, .996, 1.049, { visor: true, contrast: 0x172538 }),
  "honda-spacy": profile("city", "shield", 0xa5aaa8, .966, .91, { contrast: 0x7b8082, rack: "carrier" }),
  "honda-activa": profile("tall", "swept", 0xdfe1e4, 1.01, 1.008, { contrast: 0x85868a, rack: "carrier" }),
  "honda-beat": profile("city", "swept", 0x8797af, .944, .924, { contrast: 0x1b212c, stripe: 0xf19e1a, rack: "carrier" }),
  "honda-fizy": profile("city", "shield", 0x283441, .993, 1.012, { contrast: 0x52595c, rack: "carrier" }),
  "honda-dylan": profile("tall", "shield", 0xb5c0c1, 1.034, 1.047, { contrast: 0x303437, rack: "carrier" }),
  "yamaha-bws": profile("sport", "twin", 0x293fa6, .959, .948, { stripe: 0xf8f6ed, rack: "carrier" }),
  "yamaha-cygnus": profile("city", "diamond", 0x584739, .973, .922, { grille: "mesh", stripe: 0xa99b86, rack: "carrier" }),
  "arora-cappucino": profile("bubble", "round", 0xaea9a5, .98, .947, { saddle: 0x4a362d, mirrors: "chrome", grille: "blade", rack: "box", multispoke: true }),
  "arora-special-alfa": profile("tall", "shield", 0x7095a5, 1.021, 1.079, { bumper: true, contrast: 0x414b50, rack: "carrier" }),
  "arora-quantum": profile("sport", "split", 0xefefef, .98, .94, { stripe: 0xa02427, bumper: true, grille: "mesh" }),
  "arora-freedom": profile("sport", "swept", 0x806955, .972, .974, { contrast: 0x242931, bumper: true, visor: true }),
};
