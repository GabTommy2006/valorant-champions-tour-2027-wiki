// Đặt ảnh trong public/assets, rồi khai báo đường dẫn theo ID trong mockVctData.ts.
export const wikiAssets = {
  site: {
    icon: "/assets/icons/wiki.svg",
  },
  regionIcons: {
    Pacific: "/assets/icons/1757677849568_VCT23_INT_PACIFIC_Logo_MARK_RGB_Blue.png",
    Americas: "/assets/icons/1757677856494_VCT23_INT_AMERICAS_Logo_MARK_RGB_Orange.png",
    EMEA: "/assets/icons/1757677841319_VCT23_INT_EMEA_Logo_MARK_RGB_GREEN.png",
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
  } as Partial<Record<string, string>>,
  eventLogos: {
    // "champions-2024": "/assets/events/champions-2024.svg",
  } as Partial<Record<string, string>>,
};
