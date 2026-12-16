import { type BufferGeometry, SphereGeometry } from 'three';

/**
 * Builds the procedural Serenity Drop geometry from a 128-segment sphere:
 * for vertices with normalized y > 0.4, smoothly stretches y up to 1.6x
 * and pinches x and z gently toward the center so the silhouette is soft
 * and organic, never sharp.
 */
export function createTeardropGeometry(radius = 0.48): BufferGeometry {
  const geometry = new SphereGeometry(radius, 128, 128);
  const pos = geometry.attributes.position;

  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);

    const ny = y / radius; // -1..1
    if (ny > 0.4) {
      const t = Math.min(1, (ny - 0.4) / 0.6); // 0..1 above y = 0.4
      // C1-smooth cubic ease so the transition is completely seamless
      const smooth = t * t * (3 - 2 * t);
      const stretchedY = y * (1 + 0.6 * smooth);
      // Soft radial pinch toward the center as y rises, keeping a rounded tip
      const pinch = 1 - 0.68 * smooth * Math.pow(t, 0.5);
      pos.setXYZ(i, x * pinch, stretchedY, z * pinch);
    }
  }

  pos.needsUpdate = true;
  geometry.computeBoundingBox();
  geometry.center();
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();

  return geometry;
}
