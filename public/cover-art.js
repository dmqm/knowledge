// Cover art helpers shared by the browser and `node --test`.
//
// A cover lives at `courses/<id>/cover.svg` and is used as a CSS mask, never as
// a normal <img>: the SVG is monochrome white, so the shelf can paint it with
// the course's group colour (`var(--cat)`) and both themes follow the palette
// without a second asset. Keeping the URL builder here means server mode
// (`/files/...`) and the static build (`files/...`, relative to the site root)
// cannot drift apart.

export const COVER_FILE = 'cover.svg';

// Course ids are validated single path segments; encode anyway so a future
// caller can never smuggle a slash or quote into the mask URL.
//
// The mask URL is consumed by a declaration in `assets/styles.css`, so a
// relative URL resolves against that stylesheet, not the page. Static builds
// live at an unknown sub-path (GitHub Pages), hence `../files/...`: from
// `/assets/styles.css` it lands on the site root's `files/`, and from
// `/knowledge/assets/styles.css` on `/knowledge/files/`. Server mode has a
// real site root, so it keeps the absolute `/files/...` form.
export function coverUrl(id, isStatic = false) {
  const base = isStatic ? '../files' : '/files';
  return `${base}/${encodeURIComponent(String(id ?? ''))}/${COVER_FILE}`;
}

export function hasCover(course) {
  return Boolean(course && course.cover);
}

// Markup for one cover plate. The outer span is the tinted plate, the inner one
// carries the mask and the group colour; `aria-hidden` because the course title
// is always printed next to it. `--art` is consumed by `.cv-art-ink` in
// styles.css.
export function coverArtHTML(course, isStatic = false, { className = 'cv-art' } = {}) {
  if (!hasCover(course)) return '';
  const url = coverUrl(course.id, isStatic);
  return (
    `<span class="${className}" aria-hidden="true">` +
    `<span class="${className}-ink" style="--art:url('${url}')"></span>` +
    `</span>`
  );
}
