export type Locale = "en" | "zh";

export const LOCALES: readonly Locale[] = ["en", "zh"] as const;

/** BCP 47 tag used for `<html lang>` and `hreflang`. */
export const LANG_TAG: Record<Locale, string> = { en: "en", zh: "zh-CN" };

/** Root path of each locale. */
export const LOCALE_PATH: Record<Locale, string> = { en: "/", zh: "/zh/" };

export interface Tile {
  title: string;
  body: string;
  tag: string;
}

export type ConceptId =
  | "senate"
  | "committee"
  | "senator"
  | "chair"
  | "speaker"
  | "brief"
  | "security"
  | "install";

export interface ConceptItem {
  id: ConceptId;
  name: string;
  /** Few words: what it is. */
  role: string;
  body: string;
  points: string[];
}

export type TerminalId = "spawn" | "attach" | "inbox" | "acp" | "update";

export interface Dict {
  meta: { title: string; description: string; ogLocale: string };
  nav: {
    features: string;
    showcase: string;
    modes: string;
    governance: string;
    install: string;
    github: string;
    langGroup: string;
    home: string;
    concepts: string;
    demo: string;
    docs: string;
  };
  hero: {
    chip: string;
    titleA: string;
    titleEm: string;
    sub: string;
    worksWith: string;
    ctaDocs: string;
    ctaApp: string;
    note: string;
  };
  topology: {
    title: string;
    caption: string;
    badge: string;
    you: string;
    speaker: string;
    decision: string;
    /** Nine log lines, in the order the animation plays them. */
    log: { kind: string; text: string }[];
  };
  stats: { value: number; suffix?: string; label: string }[];
  concepts: {
    eyebrow: string;
    title: string;
    sub: string;
    tablist: string;
    snippetLabel: string;
    learnMore: string;
    items: ConceptItem[];
  };
  terminal: {
    eyebrow: string;
    title: string;
    sub: string;
    tablist: string;
    replay: string;
    copy: string;
    copied: string;
    tabs: Record<TerminalId, { label: string; caption: string }>;
  };
  docsCta: {
    eyebrow: string;
    title: string;
    sub: string;
    cta: string;
    cards: { title: string; body: string; href: string }[];
  };
  install: {
    tablist: string;
    copy: string;
    copied: string;
    tabs: Record<"curl" | "brew" | "windows" | "cargo", { label: string; hint: string }>;
  };
  quickstart: {
    eyebrow: string;
    title: string;
    sub: string;
    steps: { title: string; body: string }[];
  };
  value: {
    eyebrow: string;
    title: string;
    sub: string;
    tiles: Tile[];
    arch: {
      title: string;
      workstation: string;
      server: string;
      link: string;
      machineItems: string[];
      serverItems: string[];
    };
  };
  showcase: {
    eyebrow: string;
    title: string;
    sub: string;
    tablist: string;
    tabs: Record<"ask" | "hosted" | "config" | "mcp" | "conference" | "authorize", { label: string; caption: string }>;
  };
  modes: {
    eyebrow: string;
    title: string;
    sub: string;
    cards: { name: string; tag: string; body: string }[];
  };
  governance: {
    eyebrow: string;
    title: string;
    sub: string;
    points: { title: string; body: string }[];
    flowTitle: string;
    flow: string[];
  };
  platforms: {
    eyebrow: string;
    title: string;
    items: { name: string; detail: string }[];
  };
  cta: { title: string; sub: string; star: string; releases: string };
  footer: {
    tagline: string;
    product: string;
    resources: string;
    links: {
      github: string;
      releases: string;
      crates: string;
      brew: string;
      installSh: string;
      installPs1: string;
      macApp: string;
      architecture: string;
    };
    license: string;
    family: string;
  };
}
