// Đặt ảnh trong public/assets, rồi khai báo đường dẫn theo ID trong mockVctData.ts.
import playerPhotos from "@/data/playerPhotos.json";
import coachPhotos from "@/data/coachPhotos.json";

export const wikiAssets = {
  site: {
    icon: "/assets/icons/wiki.svg",
  },
  playerPortraits: {
    ...(playerPhotos as Partial<Record<string, string>>),
    f0rsaken: "/assets/players/f0rsaken.png",
    lukxo: "/assets/players/lukxo.png",
    sato: "/assets/players/sato.png",
    tenz: "/assets/players/tenz.png",
  } as Partial<Record<string, string>>,
  coachPortraits: coachPhotos as Partial<Record<string, string>>,
  regionIcons: {
    Pacific: "/assets/icons/1757677849568_VCT23_INT_PACIFIC_Logo_MARK_RGB_Blue.png",
    Americas: "/assets/icons/1757677856494_VCT23_INT_AMERICAS_Logo_MARK_RGB_Orange.png",
    EMEA: "/assets/icons/VCT_2027_EMEA_League_icon_darkmode.png",
    CN: "/assets/icons/1757677833011_VCT24_CN_Logo_Mark_RGB_Red.png",
  } as Record<string, string>,
  categoryIcons: {
    Champions: "/assets/icons/champions.svg",
    Masters: "/assets/icons/masters.svg",
  } as Record<string, string>,
  teamLogos: {
    // Pacific (9)
    prx: "/assets/teams/Paper_Rex_darkmode.png",
    geng: "/assets/teams/Gen.G_Esports_2026_allmode.png",
    t1: "/assets/teams/T1_2019_allmode.png",
    zeta: "/assets/teams/ZETA_DIVISION_darkmode.png",
    rrq: "/assets/teams/Team_RRQ.png",
    fs: "/assets/teams/FULL_SENSE_2023_allmode.png",
    gam: "/assets/teams/GAM_Esports_2021_full_allmode.png",
    cr: "/assets/teams/Crazy_Raccoon_2021_allmode.png",
    vl: "/assets/teams/VARREL_2026_full_allmode.png",
    qtdig: "/assets/teams/QT_DIG_2025_allmode.png",
    xipto: "/assets/teams/Xipto_Esports_2025_allmode.png",

    // Americas (11)
    sen: "/assets/teams/Sentinels_2020_allmode.png",
    loud: "/assets/teams/LOUD_allmode.png",
    "100t": "/assets/teams/100_Thieves_full_darkmode.png",
    nrg: "/assets/teams/NRG_2024_allmode.png",
    g2: "/assets/teams/G2_Esports_2019_darkmode.png",
    kru: "/assets/teams/KRU_Esports_allmode.png",
    lev: "/assets/teams/Leviatán_allmode.png",
    mibr: "/assets/teams/MIBR_2018_darkmode.png",
    "2g": "/assets/teams/2GAME_Esports_2024_allmode.png",
    srb: "/assets/teams/Shopify_Rebellion_Black_darkmode.png",

    // EMEA (12)
    fnc: "/assets/teams/Fnatic_2020_allmode.png",
    th: "/assets/teams/Team_Heretics_logo.png",
    tl: "/assets/teams/Team_Liquid_2020_darkmode.png",
    vit: "/assets/teams/Team_Vitality_2023_darkmode.png",
    kc: "/assets/teams/Karmine_Corp_allmode.png",
    m8: "/assets/teams/Gentle_Mates_2024_darkmode.png",
    bbl: "/assets/teams/BBL_Esports.png",
    fut: "/assets/teams/Futbolist_2021_darkmode.png",
    fcb: "/assets/teams/FC_Barcelona_(crest).png",
    gs: "/assets/teams/Galatasaray_Sports_Club_Logo.png",
    mdr: "/assets/teams/Mandatory.png",
    mmm: "/assets/teams/f6AIOAyN_400x400.jpg",

    // CN (9)
    edg: "/assets/teams/EDward_Gaming_2017_darkmode.png",
    blg: "/assets/teams/Bilibili_Gaming_Valorant_full_allmode.png",
    te: "/assets/teams/Trace_Esports_2025_allmode.png",
    drg: "/assets/teams/Dragon_Ranger_Gaming_allmode.png",
    jdg: "/assets/teams/JD_Gaming_2021_allmode.png",
    ag: "/assets/teams/All_Gamers_allmode.png",
    tyl: "/assets/teams/TyLoo_2016_allmode.png",
    xlg: "/assets/teams/XLG_China_2024_allmode.png",
    wbg: "/assets/teams/Weibo_allmode.png",
    nova: "/assets/teams/Nova_Esports_LATAM_allmode.png",

    // Legacy & Historical Teams (31)
    drx: "/assets/teams/DRX_2023_darkmode.png",
    fpx: "/assets/teams/FPX_logo_2021.png",
    optic: "/assets/teams/OpTic_Gaming_darkmode.png",
    giantx: "/assets/teams/GIANTX_darkmode.png",
    wolves: "/assets/teams/Wolves_Esports_full_darkmode.png",
    dfm: "/assets/teams/DetonatioN_FocusMe_2022_darkmode.png",
    ge: "/assets/teams/Global_Esports_2021.png",
    talon: "/assets/teams/Talon_Esports_2019_allmode.png",
    navi: "/assets/teams/Natus_Vincere_2021_allmode.png",
    c9: "/assets/teams/Cloud9_2023_allmode.png",
    eg: "/assets/teams/Evil_Geniuses_2024_darkmode.png",
    furia: "/assets/teams/FURIA_Esports_full_darkmode.png",
    koi: "/assets/teams/KOI_2024_allmode.png",
    ts: "/assets/teams/Team_Secret_darkmode.png",
    ns: "/assets/teams/NS_Redforce_allmode.png",
    gambit: "/assets/teams/Gambit_2020.png",
    tec: "/assets/teams/Titan_Esports_Club_2025_full_darkmode.png",
    boom: "/assets/teams/Boom_Esports_logo.png",
    m80: "/assets/teams/M80_2023_allmode.png",
    apeks: "/assets/teams/Apeks_2021_darkmode.png",
    acend: "/assets/teams/Acend_full_darkmode.png",
    xset: "/assets/teams/XSET_darkmode.png",
    enterprise: "/assets/teams/ENTERPRISE_esports_2023_allmode.svg",
    joblife: "/assets/teams/Joblife_darkmode.png",
    fireflux: "/assets/teams/Fire_Flux_Esports_darkmode_full.png",
    vikings: "/assets/teams/Team_Vikings_allmode.png",
    ef: "/assets/teams/Eternal_Fire_2023_allmode.png",
    guard: "/assets/teams/The_Guard_2022_october_full_darkmode.png",
    sharks: "/assets/teams/Sharks_Esports.png",
    ulf: "/assets/teams/ULF_Esports_darkmode.png",
    onside: "/assets/teams/ToBe_Gaming_allmode.png",
  } as Partial<Record<string, string>>,
  eventLogos: {
    // "champions-2024": "/assets/events/champions-2024.svg",
  } as Partial<Record<string, string>>,
};

const TEAM_NAME_TO_LOGO_KEY: Record<string, string> = {
  "drx": "drx",
  "kiwoom drx": "drx",
  "vision strikers": "drx",
  "funplus phoenix": "fpx",
  "optic gaming": "optic",
  "envy": "optic",
  "team envy": "optic",
  "giantx": "giantx",
  "giants gaming": "giantx",
  "wolves esports": "wolves",
  "detonation focusme": "dfm",
  "global esports": "ge",
  "talon": "talon",
  "talon esports": "talon",
  "natus vincere": "navi",
  "cloud9": "c9",
  "evil geniuses": "eg",
  "furia": "furia",
  "furia esports": "furia",
  "koi": "koi",
  "team secret": "ts",
  "nongshim redforce": "ns",
  "gambit esports": "gambit",
  "titan esports club": "tec",
  "boom esports": "boom",
  "m80": "m80",
  "apeks": "apeks",
  "acend": "acend",
  "xset": "xset",
  "enterprise esports": "enterprise",
  "joblife": "joblife",
  "fire flux esports": "fireflux",
  "team vikings": "vikings",
  "eternal fire": "ef",
  "the guard": "guard",
  "sharks esports": "sharks",
  "ulf esports": "ulf",
  "onside gaming": "onside",
};

export function getTeamLogoByName(
  teamId?: string | null,
  teamName?: string | null
): string | undefined {
  if (teamId && wikiAssets.teamLogos[teamId]) {
    return wikiAssets.teamLogos[teamId];
  }
  if (teamName) {
    const key = TEAM_NAME_TO_LOGO_KEY[teamName.trim().toLowerCase()];
    if (key && wikiAssets.teamLogos[key]) {
      return wikiAssets.teamLogos[key];
    }
  }
  return undefined;
}

export function getAgentIcon(agentName: string): string {
  const slug = agentName.toLowerCase().replace(/[^a-z0-9]/g, "");
  return `/assets/agents/${slug}.png`;
}
