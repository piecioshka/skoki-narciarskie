// Runs on the 404 page: an address of the old `/pl/` or `/en/` copy of the
// site moves to its Polish address.
import { legacyTarget } from '../lib/legacy-paths';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');
const { pathname, search, hash } = location;
const path = pathname.startsWith(base) ? pathname.slice(base.length) : pathname;
const target = legacyTarget(path || '/');

if (target) {
  location.replace(`${base}${target}${search}${hash}`);
}
