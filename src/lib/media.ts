/**
 * The portrait ("mobile") cut is used on phones and portrait tablets; the
 * landscape ("desktop") cut everywhere else. CSS uses the same rule through
 * the `vwide:` Tailwind variant (see globals.css), so layout and footage
 * always agree.
 */
export const WIDE_VIDEO_QUERY = "(min-width: 1024px), (min-width: 768px) and (orientation: landscape)";

export type VideoName = "homepage" | "badminton" | "pickleball" | "table-tennis" | "academy";

export function videoAssets(name: VideoName) {
  return {
    desktop: `/videos/${name}-desktop.mp4`,
    mobile: `/videos/${name}-mobile.mp4`,
    desktopPoster: `/images/posters/${name}-desktop.webp`,
    mobilePoster: `/images/posters/${name}-mobile.webp`,
  };
}

export type Still = { src: string; alt: string; width: number; height: number };

const still = (name: string, alt: string, width: number, height: number): Still => ({
  src: `/images/gallery/${name}.webp`,
  alt,
  width,
  height,
});

/** Order matches the editorial grid spans in Gallery.tsx (portraits fill tall slots). */
export const galleryStills: Still[] = [
  still("arena-wide", "Wide view of the Play4All Arena floor with badminton courts and table tennis tables under floodlights", 1920, 1080),
  still("badminton-shuttle", "A shuttlecock resting on the strings of a badminton racket", 720, 1280),
  still("table-tennis-focus", "A table tennis player in focus, paddle raised before a serve", 720, 1280),
  still("pickleball-serve", "A mixed doubles pair moving to the ball on an indoor pickleball court", 1600, 900),
  still("badminton-rally", "A badminton player stretching for a low return on court", 1600, 900),
  still("table-tennis-arena", "A table tennis rally beneath the Play4All Arena sign", 720, 1280),
  still("academy-coach", "A Citi Smashers Academy coach adjusting a young player's racket grip", 1280, 720),
  still("pickleball-doubles", "A pickleball player stretching for a return as her partner covers the court", 1600, 900),
  still("table-tennis-rally", "Two players in a fast table tennis rally", 1280, 720),
];

export const communityStills = {
  highFive: still("pickleball-high-five", "Two pickleball partners sharing a high five after a point", 720, 1280),
  coaching: still("academy-drills", "A young player leaping for a smash during a Citi Smashers Academy session", 720, 1280),
  arena: still("arena-floodlights", "The Play4All Arena hall lit by overhead floodlights", 1080, 1920),
};
