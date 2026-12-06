/** Reports `location:enter` when the player walks into a zone (cheap: ~13 distance checks, run a few times per second). */
export class LocationSystem {
  constructor(zones, report) { this.zones = zones; this.report = report; this.inside = new Set(); this.current = null; }
  /** @returns the zone the player is in now (or null) */
  update(x, y, z) {
    let cur = null;
    for (const zone of this.zones) {
      const inY = y >= zone.y[0] - 0.01 && y <= zone.y[1] + 0.99;
      const inside = inY && Math.hypot(x - zone.x, z - zone.z) <= zone.r;
      if (inside && !this.inside.has(zone.id)) { this.inside.add(zone.id); this.report('location:enter', zone.id, { tags: zone.tags, label: zone.id, zone: zone.id }); }
      else if (!inside && this.inside.has(zone.id)) this.inside.delete(zone.id);
      if (inside && (!cur || zone.r < cur.r)) cur = zone;       // innermost zone wins for the "entering…" banner
    }
    this.current = cur;
    return cur;
  }
}
