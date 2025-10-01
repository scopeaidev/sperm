export const designSystem = {
  colors: {
    hotPink: "#EB57A4",
    accentYellow: "#FFD447",
    cyan: "#42C6F0",
    ink: "#1B1B1F",
    bgGradient: ["#BBA6FF", "#7AD3FF"],
  },
  shape: {
    cornerRadius: 24,
    pill: true,
  },
  elevation: {
    low: "8dp",
    medium: "12dp",
    high: "16dp",
  },
  typography: {
    heading: {
      case: "uppercase",
      weight: "bold",
      size: "large",
    },
    label: {
      case: "uppercase",
      weight: "medium",
      size: "medium",
    },
  },
  layout: {
    grid: "12pt",
    padding: "large",
    spacing: "generous",
  },
  components: {
    topBar: {
      style: "black pill",
      icons: ["home", "hanger", "character", "pass", "store", "settings"],
    },
    hud: {
      style: "pillCounters",
      items: ["badge", "coin"],
    },
    cards: {
      active: {
        background: "hotPink",
        border: "accentYellow",
        icon: "hanger",
        title: "OUTFITS",
      },
      inactive: [
        {
          background: "cyan",
          icon: "mascot",
          title: "THEATRICS",
        },
        {
          background: "cyan",
          icon: "window",
          title: "INTERFACE",
        },
      ],
    },
    characterPreview: {
      pedestal: "pink/magenta glossy",
      pose: "front-facing",
    },
  },
  effects: {
    dropShadows: "subtle",
    gloss: "soft",
    highlight: "gentle",
  },
  states: {
    hover: {
      shadow: "medium",
      lift: "slight",
    },
    focus: {
      border: "accentYellow",
    },
    active: {
      scale: "0.98",
      shadow: "tight",
    },
  },
  constraints: [
    "no realism",
    "no gritty textures",
    "no small text",
    "no skeuomorphism",
  ],
} as const;
