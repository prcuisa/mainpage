/**
 * Blog illustrations (public/assets/blog/ill-*) have a transparent background so they
 * blend into the page in dark mode. Places that need an opaque image, such as link
 * previews in chat apps, use the copy in public/assets/blog/share/ instead.
 */
export const isIllustration = (src?: string) => !!src && /^\/assets\/blog\/ill-[^/]+$/.test(src);

/** The opaque version of a cover, for link previews, search engines and story cards. */
export const shareImage = (src?: string) => (src && isIllustration(src) ? src.replace("/assets/blog/ill-", "/assets/blog/share/ill-") : src);
