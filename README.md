# Silicone Mold Volume, Signed-Tetrahedron STL Displacement & Part A/B Ratio Math

Reference notes and minimal zero-dependency TypeScript/JavaScript helpers for computing **exact liquid silicone pouring weight (grams & mL)** around arbitrary 3D-printed master meshes (`.stl` / `.obj` / `.glb`), plus contour-offset shell savings and FDM master sealing parameters.

Used in production by **[STLtoMold](https://stltomold.com)** — a 100% browser-local WebAssembly (Manifold-3D) generator for [contour-hugging silicone mold boxes](https://stltomold.com/silicone-mold-generator), [two-part rigid & candle split molds](https://stltomold.com/two-part-mold-maker), and [live Part A/B silicone gram calculations](https://stltomold.com/silicone-calculator).

---

## 1. Exact Watertight Mesh Volume via Signed Tetrahedra

Given a closed, manifold triangle mesh in millimeter units with triangles $(v_0, v_1, v_2)$, the exact displacement volume $V_{\text{master}}$ in $\text{mm}^3$ is the sum of signed 6-tetrahedron determinants:

$$V_{\text{mm}^3} = \left| \frac{1}{6} \sum_{i=1}^{N} v_{i,0} \cdot (v_{i,1} \times v_{i,2}) \right|, \qquad V_{\text{mL}} = \frac{V_{\text{mm}^3}}{1000}$$

```ts
export function computeWatertightMeshVolumeMl(triangles: Float32Array): number {
  let sixVolMm3 = 0;
  for (let i = 0; i < triangles.length; i += 9) {
    const ax = triangles[i], ay = triangles[i + 1], az = triangles[i + 2];
    const bx = triangles[i + 3], by = triangles[i + 4], bz = triangles[i + 5];
    const cx = triangles[i + 6], cy = triangles[i + 7], cz = triangles[i + 8];
    sixVolMm3 +=
      ax * (by * cz - bz * cy) -
      ay * (bx * cz - bz * cx) +
      az * (bx * cy - by * cx);
  }
  return Math.abs(sixVolMm3) / 6000; // 1 cm^3 = 1,000 mm^3 = 1 mL
}
```

---

## 2. Net Silicone Pour Weight & Part A / Part B Split

Let $V_{\text{cavity}}$ be the interior volume of the 3D-printed pouring shell (either a rectangular box or a 2D-offset contour shell extruded to $H_{\text{master}} + H_{\text{headspace}}$), and $\rho$ be the mixed silicone specific gravity:

| Silicone Durometer / System | Typical Mix Ratio (by Weight) | Specific Gravity $\rho$ ($\text{g/cm}^3$) | Common Craft & Studio Use |
| :--- | :---: | :---: | :--- |
| **Shore 00-30 Platinum** | `1A : 1B` | `1.07` | Deep-undercut bubble cubes, florals & delicate reliefs |
| **Shore 15A Platinum** | `1A : 1B` | `1.08` | 90% of sculptural soy/beeswax candles & artisan soaps |
| **Shore 20A–30A Platinum** | `1A : 1B` | `1.10` | Tall ribbed pillars, Jesmonite trays & concrete masters |
| **Tin-Cure Condensation RTV** | `100A : 10B` (`10:1`) | `1.16` | Unsealed SLA/MSLA photopolymer resin masters (avoids sulfur/amine cure inhibition) |

$$m_{\text{total}} = (V_{\text{cavity, mL}} - V_{\text{master, mL}}) \times \rho \times (1 + \text{cupLossPct})$$

For a ratio $R_A : R_B$ (e.g. `1:1` or `10:1` by weight):

$$m_A = m_{\text{total}} \cdot \frac{R_A}{R_A + R_B}, \qquad m_B = m_{\text{total}} \cdot \frac{R_B}{R_A + R_B}$$

### Why Contour-Hugging Shells Save 35%–60% Liquid Silicone
Wrapping a cylindrical, oval, or organic sculpt ($55 \times 55 \times 80\text{ mm}$, $V_{\text{master}} \approx 104\text{ mL}$) in a standard square box with $8\text{ mm}$ wall clearance ($71 \times 71 \times 90\text{ mm} = 454\text{ mL}$) consumes **$350\text{ mL}$ ($378\text{ g}$) of silicone**. Offsetting the actual 2D silhouette by $8\text{ mm}$ trims the four dead corner prisms down to **$\sim 185\text{ g}$** — cutting platinum silicone cost nearly in half on the very first pour.

---

## 3. Interactive Browser Tools (Zero Server Uploads)

- **[Silicone Volume & Part A/B Gram Calculator](https://stltomold.com/silicone-calculator)** — Free online density & mix-ratio calculator for 3D printed mold boxes.
- **[Contour Silicone Mold Box Generator](https://stltomold.com/silicone-mold-generator)** — Drop any `.STL`, `.OBJ`, or `.GLB` to generate a two-piece flanged contour shell + `1.4 mm` seal-groove baseplate locally via WebAssembly.
- **[STL to Two-Part Rigid & Candle Mold Converter](https://stltomold.com/stl-to-mold)** — Automated parting plane split, `0.30 mm` radial-clearance hemisphere registration keys, flared pour spout, and multi-part `.3MF` export.
- **[Platinum Silicone Cure Inhibition & SLA Resin Guide](https://stltomold.com/guides/how-to-prevent-resin-pla-inhibition-platinum-silicone)** — Preventing tacky uncured interfaces on resin and FDM masters.

## License

MIT
