/* Houston Yogis: calendar listings that have their own page on this site.
 *
 * calendar.json is generated from the archive and carries no "this event has a
 * page" field, so the link lives here, in one place, read by calendar.html and
 * event.html. Keyed by the event's stable entity_id (ADR-0002), so a retitle or
 * a new date keeps the link. Paths start at the site root ("/...").
 *
 * Remove a line when its page is retired, in the same change. A listing with
 * no line here renders exactly as before.
 *
 * ON ANY EDIT TO THIS FILE: raise the ?v= number on its <script> tag in
 * calendar.html and event.html, or readers keep the old copy.
 */
window.HY_EVENT_PAGES = {
  'ent_41426e3c1945': { href: '/silent-nights/', label: 'See the Silent Nights page' }
};
