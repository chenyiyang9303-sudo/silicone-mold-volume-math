export interface SiliconePourEstimate {
  netVolumeMl: number;
  totalGrams: number;
  partAGrams: number;
  partBGrams: number;
  savingsPercentVsRectBox: number;
}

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
  return Math.abs(sixVolMm3) / 6000;
}

export function estimateSiliconeGrams(params: {
  cavityVolumeMl: number;
  masterVolumeMl: number;
  rectBoxCavityVolumeMl?: number;
  densityGcm3?: number;
  ratioA?: number;
  ratioB?: number;
  cupLossFactor?: number;
}): SiliconePourEstimate {
  const density = params.densityGcm3 ?? 1.08;
  const rA = params.ratioA ?? 1;
  const rB = params.ratioB ?? 1;
  const loss = params.cupLossFactor ?? 0.05;
  const netVolumeMl = Math.max(0, params.cavityVolumeMl - params.masterVolumeMl);
  const totalGrams = netVolumeMl * density * (1 + loss);
  const partAGrams = totalGrams * (rA / (rA + rB));
  const partBGrams = totalGrams * (rB / (rA + rB));
  const rectNet = params.rectBoxCavityVolumeMl
    ? Math.max(0, params.rectBoxCavityVolumeMl - params.masterVolumeMl)
    : netVolumeMl;
  const savingsPercentVsRectBox =
    rectNet > 0 ? Math.max(0, ((rectNet - netVolumeMl) / rectNet) * 100) : 0;
  return { netVolumeMl, totalGrams, partAGrams, partBGrams, savingsPercentVsRectBox };
}
