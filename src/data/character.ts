/**
 * Footer character settings.
 *
 * Put the character clip at  public/character.mp4  (see the prompt in the chat).
 * One continuous clip, camera locked, solid PURE GREEN (#00FF00) background -
 * the site removes the green automatically so she sits on the dark footer.
 *
 * Edit the times (in seconds) below to match your clip.
 * Until character.mp4 exists, the cut-out photo is used as a fallback.
 */
export const character = {
  src: "/character.mp4",
  fallbackImage: "/chinnu-cutout.png",
  keyGreen: true, // remove the green background
  segments: {
    idle: { start: 0, end: 2.5, loop: true }, // working on the laptop
    left: { start: 2.5, end: 5 }, // looks to the left
    right: { start: 5, end: 7.5 }, // looks to the right
    center: { start: 7.5, end: 14 }, // notices visitor, waves hello, points down
  },
  holdMs: 1500, // how long a reaction is held before she goes back to work
  bubbles: {
    left: "Anyone here on the left?",
    right: "Or is it on the right?",
    center: "Hi! I'm Chinnu, welcome.",
  },
};
