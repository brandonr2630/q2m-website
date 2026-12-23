#!/usr/bin/env node
/**
 * Working estimate behind no published figure: the page uses the owner's data sheet rating, 20,000 lb-in for Type E (2026-12-23).
 * Torque capacity of the QD bushings (inch-pound units), from the slip limit at the taper.
 *   screw preload      P = T / (K d)
 *   normal force       N = n P / (sin a + mu cos a)      a = taper half-angle
 *   slip torque        Ts = mu N rm                      rm = mean taper radius
 * Published rating = Ts / safety factor (at least 1.5), rounded down to the next lower figure in RATING.
 * Assumptions: dry, clean taper; mu 0.15 (checked 0.10 to 0.20); K 0.20 (checked to 0.25); SAE grade 5
 * cap screws; taper 3/4 in per foot on diameter; nominal QD dimensions.
 * Grade 5 screws and the tightening torques are confirmed by the owner (2026-12-22). Valid only for the standard taper:
 * the data sheet gives 1.79 deg per side (the first FreeCAD files had 3.576). Needs an engineer's sign-off.
 * Run:  cd scripts && node calc-qd-torque.js
 */
'use strict';
const TAPER = 0.75 / 12;             // on diameter
const PROOF = 85000;                 // psi, SAE grade 5
const SIZES = {
  E: { D: 3.834, engaged: 1.625, L: 2.625, n: 3, d: 0.5, As: 0.1419, wrench: 720, hubOD: 6.25 },
  F: { D: 4.437, engaged: 2.5, L: 3.625, n: 3, d: 0.5625, As: 0.182, wrench: 900, hubOD: 7.0 },
};
const RATING = { E: 20000, F: 28000 };   // in-lb; E matches the data sheet, F is not published

function calc(s, mu = 0.15, K = 0.2) {
  const a = Math.atan(TAPER / 2);
  const P = s.wrench / (K * s.d);
  const N = (s.n * P) / (Math.sin(a) + mu * Math.cos(a));
  const dm = s.D - (TAPER * s.engaged) / 2;
  const slip = (mu * N * dm) / 2;
  const p = N / (Math.PI * dm * s.engaged);           // contact pressure
  const k2 = (s.hubOD / dm) ** 2;
  return { preload: P, proofUse: P / s.As / PROOF, N, slip, pressure: p, hubHoop: (p * (k2 + 1)) / (k2 - 1) };
}
// Key (AISI 1018, 54 ksi yield, safety 1.5) and keyed shaft (6000 psi allowable shear) limits for a bore
const keyTorque = (s, bore, w) => Math.min(w * s.L * 0.4 * 54000 / 1.5, (w / 2) * s.L * 0.9 * 54000 / 1.5) * (bore / 2);
const shaftTorque = (bore) => (Math.PI * bore ** 3 / 16) * 6000;

module.exports = { SIZES, RATING, calc, keyTorque, shaftTorque };

if (require.main === module) {
  for (const [k, s] of Object.entries(SIZES)) {
    const r = calc(s);
    console.log(`${k}: preload ${r.preload.toFixed(0)} lb (${(100 * r.proofUse).toFixed(0)}% of proof), slip ${r.slip.toFixed(0)} in-lb, rating ${RATING[k]} (SF ${(r.slip / RATING[k]).toFixed(2)}), contact ${r.pressure.toFixed(0)} psi, hub hoop ${r.hubHoop.toFixed(0)} psi`);
    for (const [mu, K] of [[0.1, 0.2], [0.2, 0.2], [0.15, 0.25], [0.1, 0.25]]) console.log(`   mu ${mu} K ${K}: slip ${calc(s, mu, K).slip.toFixed(0)} SF ${(calc(s, mu, K).slip / RATING[k]).toFixed(2)}`);
    for (const [b, w] of [[1, 0.25], [1.5, 0.375], [2, 0.5], [2.5, 0.625], [2.875, 0.75]]) console.log(`   bore ${b}: key ${keyTorque(s, b, w).toFixed(0)}, shaft ${shaftTorque(b).toFixed(0)}`);
    console.log(`   shaft carries the full rating from ${Math.cbrt(16 * RATING[k] / (Math.PI * 6000)).toFixed(2)} in`);
  }
}
