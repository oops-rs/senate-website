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
