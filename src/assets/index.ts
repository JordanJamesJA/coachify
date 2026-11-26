const files = import.meta.glob<string>(
  "./{images,fonts,branding}/*.{png,jpg,webp,woff2,svg}",
  { eager: true, query: "?url", import: "default" },
);

export const assets = {
  images: {
    hero: files["./images/coaching-conversation.png"],
    pulse: files["./images/pulse-laptop-collaboration.png"],
    coach: files["./images/featured-coach-portrait.png"],
    testimonial: files["./images/nara-smith-portrait.png"],
    closing: files["./images/workplace-mentoring.png"],
  },
  branding: {
    wordmark: files["./branding/coachify-wordmark.svg"],
    favicon: files["./branding/coachify-favicon.svg"],
  },
};

export function getCoachPortrait(coachId: string) {
  if (coachId === "felix-chen") return assets.images.coach;
  if (coachId === "nara-smith") return assets.images.testimonial;
  return files[`./images/${coachId}-portrait.webp`];
}

export function loadBrandAssets() {
  const fonts = [
    {
      family: "Coachify Display",
      url: files["./fonts/coachify-display.woff2"],
      weight: "400",
    },
    {
      family: "Coachify Sans",
      url: files["./fonts/coachify-sans.woff2"],
      weight: "400 700",
    },
    {
      family: "Coachify Mono",
      url: files["./fonts/coachify-mono.woff2"],
      weight: "400",
    },
  ];

  for (const { family, url, weight } of fonts) {
    if (!url) continue;

    const face = new FontFace(family, `url("${url}")`, {
      weight,
      display: "swap",
    });
    document.fonts.add(face);
    void face.load().catch(() => document.fonts.delete(face));
  }

  if (assets.branding.favicon) {
    const icon = document.createElement("link");
    icon.rel = "icon";
    icon.type = "image/svg+xml";
    icon.href = assets.branding.favicon;
    document.head.append(icon);
  }
}
