export const INVITATION_TITLE_MAX_LINES = 2

/**
 * A truncation-safety ceiling, not the design target — the target is the
 * three lines every locale meets at the 360dp reference width on rail A. Five
 * lines appear at the role's own font-scale ceiling on the narrowest device;
 * the clamp sits above the worst measured case so the invitation is never cut
 * mid-sentence. Same shape as `ALMANAC_LINE_MAX_LINES`.
 */
export const INVITATION_LINE_MAX_LINES = 5
