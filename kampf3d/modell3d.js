// 3D-Modelle (Hunyuan3D) auf das Kampf-Skelett einer Figur setzen: Gelenke einpassen, Haut-Gewichte, Schrei-Mund, Arme frei vom Kopf.
// Jedes Modell hat hier seine Masse (gemessen an Vorder- und Seitenansicht, Meter im Original, Blick nach +z).
import * as THREE from 'three';
import { DecalGeometry } from 'three/addons/geometries/DecalGeometry.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export const MODELLE = {
  'fuchs_hy.glb': {
    F: 1.5, versatz: [0.055, 0.03],
    Z: { Hips: [0, 0.42, 0], LeftUpLeg: [0.075, 0.40, 0], LeftLeg: [0.062, 0.222, 0.005], LeftFoot: [0.062, 0.085, -0.02], LeftToeBase: [0.064, 0.025, 0.08], LeftToeEnd: [0.066, 0.02, 0.12],
      RightUpLeg: [-0.075, 0.40, 0], RightLeg: [-0.12, 0.222, 0.005], RightFoot: [-0.165, 0.085, -0.02], RightToeBase: [-0.175, 0.025, 0.08], RightToeEnd: [-0.18, 0.02, 0.12],
      Neck: [0, 0.695, 0.0], Head: [0, 0.745, 0.01], HeadTopEnd: [0, 0.98, 0.0],
      LeftArm: [0.095, 0.64, 0.0], LeftForeArm: [0.178, 0.585, 0.03], LeftHand: [0.25, 0.53, 0.055], LeftHandMiddle1: [0.292, 0.545, 0.065],
      RightArm: [-0.095, 0.64, 0.0], RightForeArm: [-0.182, 0.575, 0.03], RightHand: [-0.268, 0.52, 0.055], RightHandMiddle1: [-0.31, 0.527, 0.065] },
    // Zone je Punkt: 'hips' (Schwanz), 'kopf', 'hals' (Kopf 70 % / Hals 30 %), 'rock' (halb Hüfte, halb Beine), 'bein', 'oben'
    zone(q, armL, armR) {
      const haar = q.y > 0.655 && q.x > -0.245 && q.z > -0.17;
      if (!haar && q.y > 0.3 && q.y < 0.86 && ((q.z < -0.065 && q.y < 0.62 && q.x < 0.1 && armL > 0.08 && armR > 0.08) || q.z < -0.17 || (q.x < -0.16 && armR > 0.085 && q.z < -0.03))) return 'hips';
      if (q.y > 0.735 || (q.y > 0.655 && (Math.abs(q.x) > 0.125 || q.z < -0.06))) return q.y > 0.735 || Math.abs(q.x) > 0.125 || q.z < -0.06 ? 'kopf' : 'hals';
      if (q.y < 0.475 && q.y > 0.36) return 'rock';
      return q.y < 0.36 ? 'bein' : 'oben';
    },
    rock: [0.475, 0.16],   // Rock: Oberkante, Höhe des Übergangs
    mund: { x: -0.025, y: 0.752, b: 0.08, h: 0.06, oben: 0.767, ecke: 0.771, hb: 0.034, tief: 0.04, dreh: 0 },
    kopf: { c: [-0.02, 0.865, 0], r: 0.165 },
    augen: { l: [-0.0845, 0.8131], r: [0.0293, 0.8131], b: 0.0601, h: 0.0664, lid: '#f3e7e8' },   // Blinzeln: Augenmitte, Breite, Höhe, Lidfarbe
  },
  'bock_hy.glb': {
    F: 1.6, versatz: [0, 0.025],
    Z: { Hips: [0, 0.53, 0], LeftUpLeg: [0.05, 0.51, 0], LeftLeg: [0.056, 0.29, -0.02], LeftFoot: [0.085, 0.10, -0.045], LeftToeBase: [0.09, 0.03, 0.04], LeftToeEnd: [0.09, 0.02, 0.07],
      RightUpLeg: [-0.05, 0.51, 0], RightLeg: [-0.062, 0.29, -0.02], RightFoot: [-0.073, 0.10, -0.045], RightToeBase: [-0.08, 0.03, 0.04], RightToeEnd: [-0.08, 0.02, 0.07],
      Neck: [0, 0.81, -0.01], Head: [0, 0.85, 0.0], HeadTopEnd: [0, 1.09, -0.01],
      LeftArm: [0.085, 0.735, -0.01], LeftForeArm: [0.169, 0.688, -0.02], LeftHand: [0.263, 0.634, -0.02], LeftHandMiddle1: [0.315, 0.61, -0.01],
      RightArm: [-0.088, 0.735, -0.01], RightForeArm: [-0.18, 0.682, -0.02], RightHand: [-0.265, 0.629, -0.02], RightHandMiddle1: [-0.318, 0.605, -0.01] },
    zone(q, armL, armR) {
      if (q.z < -0.065 && Math.abs(q.x) < 0.13 && q.y > 0.44 && q.y < 0.67) return 'hips';                 // Stummelschwanz
      if (Math.min(armL, armR) < 0.07 && Math.abs(q.x) > 0.13) return 'oben';                                 // Arme und Hände (hängen tief)
      if (q.y > 0.855 || (q.y > 0.80 && q.z > 0.035 && Math.abs(q.x) < 0.04)) return 'kopf';             // Kopf, Hörner, Ohren, Bärtchen
      if (q.y < 0.50) return 'bein';
      if (q.y < 0.60) return 'becken';
      return 'oben';
    },
    mund: { x: 0.005, y: 0.875, b: 0.09, h: 0.05, oben: 0.8838, ecke: 0.8948, hb: 0.0376, tief: 0.03, dreh: 0.09 },
    kopf: { c: [0, 0.96, -0.01], r: 0.15 },
    augen: { l: [-0.0425, 0.9427], r: [0.0575, 0.9427], b: 0.0489, h: 0.0489, lid: '#e6b08b' },   // Blinzeln: Augenmitte, Breite, Höhe, Lidfarbe
  },
  'rentier_hy.glb': {   // steht in Kampfhaltung: linkes Bein und linke Faust vorne (an den Punkten des Modells gemessen)
    F: 1.65, versatz: [0, -0.015],
    Z: { Hips: [0, 0.40, 0.005], LeftUpLeg: [0.06, 0.38, 0.02], LeftLeg: [0.135, 0.23, 0.085], LeftFoot: [0.187, 0.074, 0.049], LeftToeBase: [0.205, 0.02, 0.125], LeftToeEnd: [0.21, 0.015, 0.165],
      RightUpLeg: [-0.06, 0.38, -0.01], RightLeg: [-0.149, 0.231, -0.128], RightFoot: [-0.199, 0.074, -0.164], RightToeBase: [-0.25, 0.02, -0.085], RightToeEnd: [-0.26, 0.015, -0.063],
      Neck: [0, 0.665, 0.005], Head: [0, 0.695, 0.02], HeadTopEnd: [0, 0.91, 0.01],
      LeftArm: [0.13, 0.62, 0.005], LeftForeArm: [0.225, 0.59, 0.045], LeftHand: [0.28, 0.54, 0.145], LeftHandMiddle1: [0.30, 0.535, 0.215],
      RightArm: [-0.14, 0.632, 0.005], RightForeArm: [-0.255, 0.571, 0.0], RightHand: [-0.32, 0.54, 0.055], RightHandMiddle1: [-0.335, 0.535, 0.135] },
    zone(q, armL, armR) {
      if (q.z < -0.115 && q.y > 0.32 && q.y < 0.48 && Math.abs(q.x) < 0.1) return 'hips';                     // Gürtelenden hinten
      if (Math.min(armL, armR) < 0.07 && Math.abs(q.x) > 0.13) return 'oben';                                 // Arme und Fäuste
      if (q.y > 0.69) return 'kopf';                                                                         // Kopf, Geweih, Ohren
      if (q.y < 0.36) return 'bein';
      if (q.y < 0.47) return 'rock';                                                                         // Gürtel und Jackensaum: halb Hüfte, halb Beine
      return 'oben';
    },
    rock: [0.47, 0.14],
    mund: { x: -0.0096, y: 0.704, b: 0.05, h: 0.035, oben: 0.7122, ecke: 0.706, hb: 0.016, tief: 0.019, dreh: 0 },
    kopf: { c: [-0.005, 0.80, 0.0], r: 0.14 },
    augen: { l: [-0.049, 0.7614], r: [0.0336, 0.7614], b: 0.0403, h: 0.0386, lid: '#e2a688' },   // Blinzeln: Augenmitte, Breite, Höhe, Lidfarbe
  },
  'baer_hy.glb': {   // vermenschlicht: menschliche Proportionen, Arme waagrecht abgespreizt, Sporthose, Bärenkopf
    F: 1.85, versatz: [0, 0],
    Z: { Hips: [0, 0.43, -0.01], LeftUpLeg: [0.10, 0.41, -0.01], LeftLeg: [0.175, 0.22, -0.01], LeftFoot: [0.215, 0.075, -0.04], LeftToeBase: [0.23, 0.025, 0.05], LeftToeEnd: [0.24, 0.02, 0.10],
      RightUpLeg: [-0.10, 0.41, -0.01], RightLeg: [-0.18, 0.22, -0.01], RightFoot: [-0.22, 0.075, -0.04], RightToeBase: [-0.235, 0.025, 0.05], RightToeEnd: [-0.245, 0.02, 0.10],
      Neck: [0, 0.80, -0.03], Head: [0, 0.85, -0.01], HeadTopEnd: [0, 1.03, 0],
      LeftArm: [0.17, 0.79, -0.03], LeftForeArm: [0.30, 0.79, -0.03], LeftHand: [0.40, 0.79, -0.02], LeftHandMiddle1: [0.47, 0.78, 0.05],
      RightArm: [-0.17, 0.79, -0.03], RightForeArm: [-0.30, 0.79, -0.03], RightHand: [-0.40, 0.79, -0.02], RightHandMiddle1: [-0.47, 0.78, 0.05] },
    zone(q) {
      if (Math.abs(q.x) > 0.25 && q.y > 0.68) return 'arm';                                                  // Arme und Pranken
      if (Math.abs(q.x) > 0.13 && q.y > 0.68 && q.y < 0.88) return 'schulter';                               // Schultern: weicher Übergang Rumpf → Arm
      if (q.y > 0.86) return 'kopf';                                                                         // Kopf, Ohren, Schnauze
      if (q.y > 0.80) return 'hals';
      if (q.y < 0.34) return 'bein';
      if (q.y < 0.47) return 'rock';                                                                         // Sporthose: halb Hüfte, halb Beine
      return 'rumpf';
    },
    rock: [0.47, 0.13],
    schulter: [0.13, 0.26],
    mund: null,
    kopf: { c: [0, 0.93, 0.03], r: 0.13 },
    augen: { l: [-0.0339, 0.936], r: [0.0339, 0.936], b: 0.0349, h: 0.0209, lid: '#7b4b29' },   // Blinzeln: Augenmitte, Breite, Höhe, Lidfarbe
    reich: 0.05,  // Pranken mit Krallen
  },
  'gargol_hy.glb': {   // Gargol: hager, lange Arme und Beine, Fledermausflügel (eigene Knochen), Brille, Blumen-Pumphose, Flip-Flops
    F: 1.75, versatz: [0, 0],
    // Beine wie im Modell: Hüftgelenke hoch in der Pumphose, Knie knapp über dem Hosenbund unten, Schienbeine gerade, Füsse leicht nach aussen gedreht
    Z: { Hips: [-0.01, 0.45, 0.02], LeftUpLeg: [0.065, 0.43, 0.02], LeftLeg: [0.065, 0.25, -0.015], LeftFoot: [0.064, 0.08, -0.05], LeftToeBase: [0.10, 0.02, 0.05], LeftToeEnd: [0.125, 0.01, 0.11],
      RightUpLeg: [-0.085, 0.43, 0.02], RightLeg: [-0.12, 0.25, -0.005], RightFoot: [-0.142, 0.08, -0.03], RightToeBase: [-0.165, 0.025, 0.05], RightToeEnd: [-0.176, 0.02, 0.12],
      Neck: [0, 0.71, -0.01], Head: [0, 0.77, 0.0], HeadTopEnd: [0, 1.0, 0],
      LeftArm: [0.12, 0.67, -0.02], LeftForeArm: [0.24, 0.57, -0.02], LeftHand: [0.31, 0.48, 0.01], LeftHandMiddle1: [0.33, 0.41, 0.03],
      RightArm: [-0.12, 0.67, -0.02], RightForeArm: [-0.24, 0.57, -0.02], RightHand: [-0.31, 0.48, 0.01], RightHandMiddle1: [-0.33, 0.41, 0.03] },
    zone(q, armL, armR) {
      if ((Math.min(armL, armR) < 0.05 && Math.abs(q.x) > 0.13 && q.y < 0.68) || (Math.abs(q.x) > 0.2 && q.y > 0.33 && q.y < 0.68)) return 'arm';   // Arme und Krallenhände
      if (q.y > 0.76) return 'kopf';                                                                         // Kopf, Ohren, Haare, Brille
      if (q.y > 0.71) return 'hals';
      if (q.y < 0.40) return 'bein';                                                                         // Hosenbeine und Unterschenkel
      if (q.y < 0.50) return 'rock';                                                                         // Hosenbund: halb Hüfte, halb Beine
      return 'rumpf';
    },
    rock: [0.50, 0.10],
    // Flügel: hinten am Rücken, Haut liegt hinter den Armen; oben die Flügelhaken (die Ohren davor bleiben am Kopf)
    fluegel: { punkte: [[0.09, 0.70, -0.08], [0.235, 0.93, -0.055], [0.42, 0.80, -0.06], [0.57, 0.68, -0.06]],
      // Flügelhaut hinter den Armen; oben entscheidet der Abstand: näher am Flügelknochen als am Ohr (die Ohren sitzen direkt davor)
      ist(q, arm) { const x = Math.abs(q.x); if (x <= 0.09 || q.y <= 0.55) return false; if (x > 0.36) return true;
        if (q.y <= 0.74) return q.z < -0.06 && arm > 0.04;
        if (x <= 0.13) return false;
        const d = (a, b) => { const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], ap = [x - a[0], q.y - a[1], q.z - a[2]], t = Math.max(0, Math.min(1, (ab[0] * ap[0] + ab[1] * ap[1] + ab[2] * ap[2]) / (ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2)));
          return Math.hypot(ap[0] - t * ab[0], ap[1] - t * ab[1], ap[2] - t * ab[2]); };
        const W = this.punkte, fl = Math.min(d(W[0], W[1]), d(W[1], W[2]), d(W[2], W[3]));
        return fl < d([0.12, 0.86, -0.01], [0.27, 0.915, -0.005]); } },
    mund: null,
    kopf: { c: [0, 0.87, 0.02], r: 0.13 },
    augen: { l: [-0.0439, 0.8775], r: [0.0548, 0.8775], b: 0.0424, h: 0.0309, lid: '#e6e3ea' },   // Blinzeln: Augenmitte, Breite, Höhe, Lidfarbe
  },
  'nashorn_hy.glb': {   // Herr Horn: Nashornkopf, grosser breiter Menschenkörper, blauer Anzug, rosa Hemd, Blumenkrawatte, Goldringe, Springerstiefel
    F: 1.85, versatz: [0, 0],
    Z: { Hips: [0, 0.47, 0.0], LeftUpLeg: [0.09, 0.45, 0.0], LeftLeg: [0.095, 0.27, -0.03], LeftFoot: [0.11, 0.10, -0.09], LeftToeBase: [0.15, 0.03, -0.01], LeftToeEnd: [0.165, 0.02, 0.05],
      RightUpLeg: [-0.09, 0.45, 0.0], RightLeg: [-0.095, 0.27, -0.03], RightFoot: [-0.11, 0.10, -0.09], RightToeBase: [-0.15, 0.03, -0.01], RightToeEnd: [-0.165, 0.02, 0.05],
      Neck: [0, 0.78, -0.04], Head: [0, 0.84, 0.02], HeadTopEnd: [0, 1.06, 0.02],
      LeftArm: [0.21, 0.75, -0.06], LeftForeArm: [0.34, 0.69, -0.03], LeftHand: [0.47, 0.66, 0.05], LeftHandMiddle1: [0.54, 0.64, 0.10],
      RightArm: [-0.21, 0.75, -0.06], RightForeArm: [-0.34, 0.69, -0.03], RightHand: [-0.47, 0.66, 0.05], RightHandMiddle1: [-0.54, 0.64, 0.10] },
    zone(q) {
      if (Math.abs(q.x) > 0.27 && q.y > 0.55) return 'arm';                                                  // Arme, Goldringe, Hände
      if (Math.abs(q.x) > 0.15 && q.y > 0.6 && q.y < 0.86) return 'schulter';                               // breite Schultern: weicher Übergang
      if (q.y > 0.83) return 'kopf';                                                                         // Nashornkopf mit Horn und Haaren
      if (q.y > 0.79) return 'hals';
      if (q.y < 0.38) return 'bein';
      if (q.y < 0.50) return 'rock';                                                                         // Sakko-Saum und Hosenbund
      return 'rumpf';
    },
    rock: [0.50, 0.12],
    schulter: [0.15, 0.28],
    mund: null,
    kopf: { c: [0, 0.93, 0.10], r: 0.16 },
    augen: { l: [-0.0442, 0.9533], r: [0.0442, 0.9533], b: 0.0258, h: 0.0135, lid: '#8f939d' },   // Blinzeln: Augenmitte, Breite, Höhe, Lidfarbe
    kopfHoch: 14,   // hält den Kopf gehoben (schaut auf alle herab)
    reich: 0.05,
  },
  'elefant_hy.glb': {   // Frau Rüssel: nette Lehrerin, massiger fassförmiger Körper, hochgeschlossene Bluse, langer Faltenrock
    F: 1.7, versatz: [0, 0],
    Z: { Hips: [0, 0.50, 0], LeftUpLeg: [0.10, 0.48, 0], LeftLeg: [0.12, 0.27, 0.0], LeftFoot: [0.13, 0.09, -0.03], LeftToeBase: [0.135, 0.03, 0.07], LeftToeEnd: [0.14, 0.02, 0.12],
      RightUpLeg: [-0.10, 0.48, 0], RightLeg: [-0.12, 0.27, 0.0], RightFoot: [-0.13, 0.09, -0.03], RightToeBase: [-0.135, 0.03, 0.07], RightToeEnd: [-0.14, 0.02, 0.12],
      Neck: [0, 0.84, -0.02], Head: [0, 0.88, 0.0], HeadTopEnd: [0, 1.12, 0],
      LeftArm: [0.21, 0.78, -0.04], LeftForeArm: [0.33, 0.77, -0.02], LeftHand: [0.42, 0.81, 0.03], LeftHandMiddle1: [0.47, 0.83, 0.06],
      RightArm: [-0.21, 0.78, -0.04], RightForeArm: [-0.33, 0.77, -0.02], RightHand: [-0.42, 0.81, 0.03], RightHandMiddle1: [-0.47, 0.83, 0.06] },
    zone(q) {
      if (Math.abs(q.x) > 0.26 && q.y > 0.66 && q.y < 0.89) return 'arm';                                   // Puffärmel und Hände
      if (q.y > 0.87) return 'kopf';                                                                         // Kopf, Ohren, Rüssel
      if (q.y > 0.84) return 'hals';
      if (Math.abs(q.x) > 0.14 && q.y > 0.66) return 'schulter';
      if (q.y < 0.15) return 'bein';                                                                         // Füsse unter dem Rock
      if (q.y < 0.62) return 'rock';                                                                         // langer Rock: geht weich mit den Beinen
      return 'rumpf';
    },
    rock: [0.62, 0.5],
    schulter: [0.14, 0.26],
    mund: null,
    kopf: { c: [0, 0.98, 0.08], r: 0.2 },
    augen: { l: [-0.0575, 1.026], r: [0.0498, 1.026], b: 0.0345, h: 0.0422, lid: '#97a0ad' },   // Blinzeln: Augenmitte, Breite, Höhe, Lidfarbe
    dick: 1.6, abst: 1.5,   // breiter Körper: mehr Platz und dickere Trefferzonen
  },
  'lama_hy.glb': {   // Frau Wolle: Tänzerin mit grossem Wollkopf, Hornbrille, Creolen, Tanzkleid rosa/türkis
    F: 1.5, versatz: [0, 0],
    Z: { Hips: [0.03, 0.30, 0], LeftUpLeg: [0.09, 0.28, 0], LeftLeg: [0.12, 0.17, 0], LeftFoot: [0.14, 0.07, -0.03], LeftToeBase: [0.155, 0.02, 0.03], LeftToeEnd: [0.16, 0.015, 0.06],
      RightUpLeg: [-0.03, 0.28, 0], RightLeg: [-0.05, 0.17, 0], RightFoot: [-0.06, 0.07, -0.03], RightToeBase: [-0.06, 0.02, 0.03], RightToeEnd: [-0.06, 0.015, 0.06],
      Neck: [0, 0.70, 0], Head: [0, 0.74, 0.0], HeadTopEnd: [0, 1.12, 0],
      LeftArm: [0.11, 0.66, 0], LeftForeArm: [0.22, 0.66, 0], LeftHand: [0.30, 0.67, 0.02], LeftHandMiddle1: [0.36, 0.67, 0.03],
      RightArm: [-0.11, 0.66, 0], RightForeArm: [-0.22, 0.66, 0], RightHand: [-0.30, 0.67, 0.02], RightHandMiddle1: [-0.36, 0.67, 0.03] },
    zone(q) {
      if (Math.abs(q.x) > 0.17 && q.y > 0.56 && q.y < 0.73) return 'arm';                                   // Puffärmel und Hände
      if (q.y > 0.72) return 'kopf';                                                                         // grosser Wollkopf, Brille, Ohrringe
      if (q.y < 0.24) return 'bein';
      if (q.y < 0.50) return 'rock';                                                                         // Tanzrock
      return 'rumpf';
    },
    rock: [0.50, 0.26],
    mund: null,
    kopf: { c: [0, 0.92, 0.03], r: 0.2 },
    augen: { l: [-0.0675, 0.9123], r: [0.0613, 0.92], b: 0.0537, h: 0.0575, lid: '#f5e8d5' },   // Blinzeln: Augenmitte, Breite, Höhe, Lidfarbe
  },
  'luchs_hy.glb': {   // Luchs Leopold: gross, lange Beine, Lederjacke, türkise Leggins, hohe Stiefel, langer Schwanz (eigene Knochenkette)
    F: 1.8, versatz: [0, 0],
    Z: { Hips: [0, 0.46, 0], LeftUpLeg: [0.065, 0.44, 0], LeftLeg: [0.095, 0.25, -0.01], LeftFoot: [0.13, 0.08, -0.02], LeftToeBase: [0.155, 0.03, 0.06], LeftToeEnd: [0.16, 0.02, 0.12],
      RightUpLeg: [-0.065, 0.44, 0], RightLeg: [-0.095, 0.25, -0.01], RightFoot: [-0.13, 0.08, -0.02], RightToeBase: [-0.155, 0.03, 0.06], RightToeEnd: [-0.16, 0.02, 0.12],
      Neck: [0, 0.72, -0.01], Head: [0, 0.76, 0], HeadTopEnd: [0, 1.0, 0],
      LeftArm: [0.10, 0.69, -0.01], LeftForeArm: [0.25, 0.69, -0.01], LeftHand: [0.36, 0.675, 0.0], LeftHandMiddle1: [0.40, 0.67, 0.0],
      RightArm: [-0.10, 0.69, -0.01], RightForeArm: [-0.25, 0.69, -0.01], RightHand: [-0.36, 0.675, 0.0], RightHandMiddle1: [-0.40, 0.67, 0.0] },
    zone(q) {
      if (Math.abs(q.x) > 0.15 && q.y > 0.6 && q.y < 0.76) return 'arm';                                    // Jackenärmel und Pfoten
      if (q.y > 0.76) return 'kopf';                                                                         // Kopf mit Pinselohren
      if (q.y > 0.72) return 'hals';
      if (q.y < 0.40) return 'bein';
      if (q.y < 0.50) return 'rock';                                                                         // Gürtel und Jackensaum
      return 'oben';
    },
    rock: [0.50, 0.10],
    schwanz: { punkte: [[0, 0.515, -0.07], [0, 0.515, -0.13], [0, 0.513, -0.19], [0, 0.51, -0.25], [0, 0.51, -0.31], [0, 0.51, -0.37], [0, 0.51, -0.435]], r: 0.04, minZ: -0.068,
      ruhe: [[0, 0.515, -0.07], [0, 0.49, -0.13], [0, 0.45, -0.18], [0, 0.40, -0.21], [0, 0.35, -0.23], [0, 0.31, -0.24], [0, 0.28, -0.24]] },   // hängt nach hinten unten
    mund: null,
    kopf: { c: [0, 0.86, 0.02], r: 0.13 },
    augen: { l: [-0.0473, 0.8525], r: [0.0374, 0.8525], b: 0.0473, h: 0.0473, lid: '#d89a56' },   // Blinzeln: Augenmitte, Breite, Höhe, Lidfarbe
  },
  'ratte_hy.glb': {   // Rudi: dünn, Kapuzenpulli, Schwanz mit eigener Knochenkette; das Maul grinst schon offen (kein Schrei-Mund)
    F: 1.6, versatz: [-0.03, 0],
    Z: { Hips: [0, 0.34, 0], LeftUpLeg: [0.07, 0.32, 0], LeftLeg: [0.133, 0.183, 0.008], LeftFoot: [0.20, 0.07, -0.01], LeftToeBase: [0.215, 0.02, 0.07], LeftToeEnd: [0.215, 0.015, 0.115],
      RightUpLeg: [-0.07, 0.32, 0], RightLeg: [-0.112, 0.183, 0.011], RightFoot: [-0.18, 0.07, -0.01], RightToeBase: [-0.185, 0.02, 0.07], RightToeEnd: [-0.19, 0.015, 0.115],
      Neck: [0, 0.62, -0.01], Head: [0, 0.66, 0.0], HeadTopEnd: [0, 0.93, 0],
      LeftArm: [0.13, 0.56, 0], LeftForeArm: [0.205, 0.45, -0.03], LeftHand: [0.235, 0.40, -0.02], LeftHandMiddle1: [0.245, 0.33, 0.0],
      RightArm: [-0.13, 0.56, 0], RightForeArm: [-0.205, 0.45, -0.03], RightHand: [-0.235, 0.40, -0.02], RightHandMiddle1: [-0.245, 0.33, 0.0] },
    zone(q, armL, armR) {
      if ((Math.min(armL, armR) < 0.06 && Math.abs(q.x) > 0.15 && q.y < 0.58) || (Math.min(armL, armR) < 0.09 && Math.abs(q.x) > 0.18 && q.y < 0.45)) return 'oben';   // Arme, Hände, Fingerspitzen
      if (q.y > 0.66) return 'kopf';                                                                         // Kopf, Ohren, Haarbüschel
      if (q.y > 0.62) return 'hals';
      if (q.y < 0.30) return 'bein';
      if (q.y < 0.38) return 'rock';                                                                         // Pulli-Saum und Hosenbund
      return 'oben';
    },
    rock: [0.38, 0.12],
    // Zackenast unten am Schwanz und das absteigende Ende weg: der Schwanz endet oben in der Kurve
    weg: q => q.z < -0.2 && ((q.x > 0.27 && q.y < 0.195) || (q.x > 0.29 && q.x < 0.42 && q.y < 0.222 && q.z < -0.295) || (q.x > 0.445 && q.y < 0.377 && q.z < -0.3)),
    schwanz: { punkte: [[0.03, 0.285, -0.17], [0.09, 0.265, -0.21], [0.17, 0.238, -0.245], [0.25, 0.226, -0.275], [0.32, 0.25, -0.30], [0.37, 0.32, -0.32], [0.42, 0.378, -0.345]], r: 0.045, minZ: -0.165,
      ruhe: [[0.03, 0.285, -0.17], [0.05, 0.26, -0.26], [0.07, 0.235, -0.35], [0.09, 0.235, -0.44], [0.10, 0.27, -0.52], [0.11, 0.34, -0.57], [0.12, 0.42, -0.59]] },   // Ruhelage im Spiel: nach hinten, Spitze nach oben
    mund: null,
    kopf: { c: [0, 0.77, 0.03], r: 0.16 },
    augen: { l: [-0.0184, 0.7823], r: [0.0877, 0.7853], b: 0.0583, h: 0.0521, lid: '#5c7385' },   // Blinzeln: Augenmitte, Breite, Höhe, Lidfarbe
  },
};

// Gepackte Modelle (meshopt, Phase 8a) haben verschachtelte oder ganzzahlige Werte: hier wieder in einfache Kommazahlen umwandeln.
export function entpacken(g0) {
  const g = new THREE.BufferGeometry();
  for (const [n, a] of Object.entries(g0.attributes)) { const f = new Float32Array(a.count * a.itemSize);
    for (let i = 0; i < a.count; i++) for (let c = 0; c < a.itemSize; c++) f[i * a.itemSize + c] = a.getComponent ? a.getComponent(i, c) : [a.getX, a.getY, a.getZ, a.getW][c].call(a, i);
    g.setAttribute(n, new THREE.BufferAttribute(f, a.itemSize)); }
  if (g0.index) g.setIndex(new THREE.BufferAttribute(Uint32Array.from(g0.index.array), 1));
  if (!g.attributes.normal) g.computeVertexNormals();
  return g;
}
export function modellEinbauen(scene, k, fg, M) {
  const B = k.B, WP = b => b.getWorldPosition(new THREE.Vector3()), F = M.F;
  k.mixer.stopAllAction(); k.mixer.uncacheRoot(k.model); k.laufend = null;   // sonst setzt der Mixer später die X-Bot-Masse zurück
  k.root.position.set(0, 0, 0); k.root.rotation.set(0, 0, 0); k.root.updateMatrixWorld(true);
  const hipsAlt = B.Hips.position.clone(), kopfAlt = B.HeadTopEnd ? WP(B.HeadTopEnd).y : null;   // X-Bot: Hüfte und Scheitel vor dem Anpassen
  let fm = null; fg.scene.updateMatrixWorld(true); fg.scene.traverse(o => { if (o.isMesh && !fm) fm = o; });
  const geo = entpacken(fm.geometry); geo.applyMatrix4(fm.matrixWorld); geo.translate(-M.versatz[0], 0, -M.versatz[1]); geo.scale(F, F, F);
  const Z = {}; for (const [n, p] of Object.entries(M.Z)) Z[n] = V(...p).multiplyScalar(F);
  const KETTE = { LeftUpLeg: 'LeftLeg', LeftLeg: 'LeftFoot', LeftFoot: 'LeftToeBase', LeftToeBase: 'LeftToeEnd', RightUpLeg: 'RightLeg', RightLeg: 'RightFoot', RightFoot: 'RightToeBase', RightToeBase: 'RightToeEnd',
    LeftShoulder: 'LeftArm', LeftArm: 'LeftForeArm', LeftForeArm: 'LeftHand', LeftHand: 'LeftHandMiddle1', RightShoulder: 'RightArm', RightArm: 'RightForeArm', RightForeArm: 'RightHand', RightHand: 'RightHandMiddle1', Spine2: 'Neck', Neck: 'Head', Head: 'HeadTopEnd' };
  const upd = () => k.root.updateMatrixWorld(true);
  function ausrichten(b, c, ziel) { upd(); const pb = WP(b), d = ziel.clone().sub(pb), v = WP(c).sub(pb); c.position.multiplyScalar(d.length() / v.length());
    const q = new THREE.Quaternion().setFromUnitVectors(v.normalize(), d.clone().normalize()), bw = b.getWorldQuaternion(new THREE.Quaternion()), pw = b.parent.getWorldQuaternion(new THREE.Quaternion());
    b.quaternion.copy(pw.invert().multiply(q).multiply(bw)); upd(); }
  // Rolle um die eigene Achse festhalten (Beine: wohin das Knie zeigt; Füsse: Sohle flach). Bezug im Knochen, gemessen in der X-Bot-Ruhehaltung.
  upd(); const BEZUG = {};
  for (const n of ['LeftUpLeg', 'LeftLeg', 'RightUpLeg', 'RightLeg']) BEZUG[n] = V(0, 0, 1).applyQuaternion(B[n].getWorldQuaternion(new THREE.Quaternion()).invert());
  for (const n of ['LeftFoot', 'LeftToeBase', 'RightFoot', 'RightToeBase']) BEZUG[n] = V(0, 1, 0).applyQuaternion(B[n].getWorldQuaternion(new THREE.Quaternion()).invert());
  function knieVorn(s) {   // Richtung, in die das Knie zeigt: weg von der Linie Hüfte–Knöchel, sonst Fussrichtung
    const h = Z[s + 'UpLeg'], kn = Z[s + 'Leg'], f = Z[s + 'Foot'], l = f.clone().sub(h), t = clamp(kn.clone().sub(h).dot(l) / l.lengthSq(), 0, 1);
    const aus = kn.clone().sub(h.clone().addScaledVector(l, t)), fuss = Z[s + 'ToeBase'].clone().sub(f).setY(0);
    return aus.length() > 0.012 * F ? aus.normalize().lerp(fuss.normalize(), 0.3).normalize() : fuss.normalize();
  }
  function ausrichtenRolle(b, c, ziel, refNeu) {   // wie ausrichten, dazu dreht der Bezug des Knochens in Richtung refNeu
    upd(); const pb = WP(b), d = ziel.clone().sub(pb), v = WP(c).sub(pb); c.position.multiplyScalar(d.length() / v.length());
    const bw = b.getWorldQuaternion(new THREE.Quaternion()), refAlt = BEZUG[b.name.replace('mixamorig', '').replace(/[^A-Za-z0-9]/g, '')].clone().applyQuaternion(bw);
    const basis = (x, r) => { x = x.clone().normalize(); const y = r.clone().addScaledVector(x, -r.dot(x)).normalize(), z = x.clone().cross(y); return new THREE.Matrix4().makeBasis(x, y, z); };
    const R = basis(d, refNeu).multiply(basis(v, refAlt).invert()), q = new THREE.Quaternion().setFromRotationMatrix(R), pw = b.parent.getWorldQuaternion(new THREE.Quaternion());
    b.quaternion.copy(pw.invert().multiply(q).multiply(bw)); upd();
  }
  upd(); B.Hips.position.copy(B.Hips.parent.worldToLocal(Z.Hips.clone())); upd();
  for (const n of ['LeftUpLeg', 'RightUpLeg']) B[n].position.copy(B.Hips.worldToLocal(Z[n].clone())); upd();
  { const kk = (Z.Neck.y - Z.Hips.y) / (WP(B.Neck).y - WP(B.Hips).y); for (const n of ['Spine', 'Spine1', 'Spine2', 'Neck', 'LeftShoulder', 'RightShoulder']) B[n].position.multiplyScalar(kk); upd(); }
  for (const sd of ['Left', 'Right']) { const kv = knieVorn(sd);
    ausrichtenRolle(B[sd + 'UpLeg'], B[sd + 'Leg'], Z[sd + 'Leg'], kv); ausrichtenRolle(B[sd + 'Leg'], B[sd + 'Foot'], Z[sd + 'Foot'], kv);
    ausrichtenRolle(B[sd + 'Foot'], B[sd + 'ToeBase'], Z[sd + 'ToeBase'], V(0, 1, 0)); ausrichtenRolle(B[sd + 'ToeBase'], B[sd + 'ToeEnd'], Z[sd + 'ToeEnd'], V(0, 1, 0)); }
  for (const n of ['Spine2', 'Neck', 'Head', 'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand']) ausrichten(B[n], B[KETTE[n]], Z[KETTE[n]]);
  for (const s of ['Left', 'Right']) { const h = B[s + 'Hand']; h.traverse(o => { if (o !== h && o.isBone && o.parent !== h) o.position.multiplyScalar(0.55); }); for (const c of h.children) if (c.isBone && !/Middle1/.test(c.name)) c.position.multiplyScalar(0.7); }
  upd();
  // Schwanz: eigene Knochenkette an der Hüfte (Ruhe-Drehung wie die Hüfte), wird pro Bild nachgeführt
  const SW = M.schwanz ? M.schwanz.punkte.map(p => V(...p).multiplyScalar(F)) : null, SK = [];
  if (SW) { let eltern = B.Hips;
    for (let i = 0; i < SW.length - 1; i++) { const b = new THREE.Bone(); b.name = 'Schwanz' + i; eltern.add(b); upd(); b.position.copy(eltern.worldToLocal(SW[i].clone())); upd(); SK.push(b); eltern = b; } }
  // Flügel: je Seite eine Knochenkette am oberen Rücken (Spine2), Punkte im Modell für die linke Seite (x > 0), rechts gespiegelt
  const FL = M.fluegel ? [1, -1].map(s => { const pts = M.fluegel.punkte.map(p => V(p[0] * s, p[1], p[2]).multiplyScalar(F)), bs = []; let el = B.Spine2;
    for (let i = 0; i < pts.length - 1; i++) { const b = new THREE.Bone(); b.name = 'Fluegel' + (s > 0 ? 'L' : 'R') + i; el.add(b); upd(); b.position.copy(el.worldToLocal(pts[i].clone())); upd(); bs.push(b); el = b; }
    return { s, pts, bs }; }) : null;
  // Haut-Gewichte
  const BONES = []; k.model.traverse(o => { if (o.isBone) BONES.push(o); }); const BI = new Map(BONES.map((b, i) => [b, i]));
  const KIND = { Hips: 'Spine', Spine: 'Spine1', Spine1: 'Spine2', Spine2: 'Neck', Neck: 'Head', Head: 'HeadTopEnd', LeftShoulder: 'LeftArm', LeftArm: 'LeftForeArm', LeftForeArm: 'LeftHand', LeftHand: 'LeftHandMiddle1', RightShoulder: 'RightArm', RightArm: 'RightForeArm', RightForeArm: 'RightHand', RightHand: 'RightHandMiddle1', LeftUpLeg: 'LeftLeg', LeftLeg: 'LeftFoot', LeftFoot: 'LeftToeBase', LeftToeBase: 'LeftToeEnd', RightUpLeg: 'RightLeg', RightLeg: 'RightFoot', RightFoot: 'RightToeBase', RightToeBase: 'RightToeEnd' };
  const SEG = Object.keys(KIND).map(n => [BI.get(B[n]), WP(B[n]), WP(B[KIND[n]]), n]);
  const P = geo.attributes.position, N = P.count, si = new Uint16Array(N * 4), sw = new Float32Array(N * 4), p = new THREE.Vector3(), t1 = new THREE.Vector3();
  const nur = n => [[BI.get(B[n]), 1]];
  const segAbst = (a, c) => { t1.copy(c).sub(a); const l = t1.lengthSq(), t = l ? clamp(p.clone().sub(a).dot(t1) / l, 0, 1) : 0; return p.distanceTo(a.clone().addScaledVector(t1, t)); };
  const nachAbstand = erlaubt => SEG.filter(sg => erlaubt.includes(sg[3])).map(([b, a, c]) => [b, 1 / Math.pow(segAbst(a, c) / F + 0.01, 5)]).sort((x, y) => y[1] - x[1]).slice(0, 4);
  const BEIN = ['Hips', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase', 'RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase'];
  const OBEN = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand'];
  const ARMR = SEG.filter(sg => ['RightArm', 'RightForeArm', 'RightHand'].includes(sg[3])), ARML = SEG.filter(sg => ['LeftArm', 'LeftForeArm', 'LeftHand'].includes(sg[3]));
  const ZONE = new Uint8Array(N), ZNR = { oben: 0, hips: 1, kopf: 2, hals: 2, rock: 3, bein: 4, becken: 5, rumpf: 0, arm: 0, schwanz: 1, schulter: 0, halsWeich: 2, fluegel: 0 };
  for (let v = 0; v < N; v++) {
    p.fromBufferAttribute(P, v); const q = p.clone().divideScalar(F);
    const armR = Math.min(...ARMR.map(([, a, c]) => segAbst(a, c))) / F, armL = Math.min(...ARML.map(([, a, c]) => segAbst(a, c))) / F;
    let sp = null;
    if (SW && q.z < M.schwanz.minZ) { let best = 1e9; for (let i = 0; i < SW.length - 1; i++) { const a = SW[i], c = SW[i + 1]; t1.copy(c).sub(a); const t = clamp(p.clone().sub(a).dot(t1) / t1.lengthSq(), 0, 1), d = p.distanceTo(a.clone().addScaledVector(t1, t)) / F; if (d < best) { best = d; sp = [i, t]; } } if (best > M.schwanz.r) sp = null; }
    const z = sp ? 'schwanz' : FL && M.fluegel.ist(q, Math.min(armL, armR)) ? 'fluegel' : M.zone(q, armL, armR); ZONE[v] = ZNR[z]; let w;
    if (z === 'fluegel') { const f = FL[q.x > 0 ? 0 : 1]; let best = 1e9, bi = 0, bt = 0;   // nächster Abschnitt der Flügelkette, weich ineinander übergehend
      for (let i = 0; i < f.bs.length; i++) { const a = f.pts[i], c = f.pts[i + 1]; t1.copy(c).sub(a); const t = clamp(p.clone().sub(a).dot(t1) / t1.lengthSq(), 0, 1), d = p.distanceTo(a.clone().addScaledVector(t1, t)); if (d < best) { best = d; bi = i; bt = t; } }
      const n = f.bs.length; w = [[BI.get(f.bs[bi]), 1]];
      if (bt > 0.7 && bi + 1 < n) w = [[BI.get(f.bs[bi]), 1.7 - bt], [BI.get(f.bs[bi + 1]), bt - 0.7]];
      else if (bt < 0.3) w = [[BI.get(f.bs[bi]), 0.7 + bt], [bi ? BI.get(f.bs[bi - 1]) : BI.get(B.Spine2), 0.3 - bt]]; }
    else if (z === 'schwanz') { const [i, t] = sp, n = SK.length; w = [[BI.get(SK[i]), 1]];
      if (t > 0.5 && i + 1 < n) w = [[BI.get(SK[i]), 1.5 - t], [BI.get(SK[i + 1]), t - 0.5]]; else if (t < 0.5) w = [[BI.get(SK[i]), 0.5 + t], [i ? BI.get(SK[i - 1]) : BI.get(B.Hips), 0.5 - t]]; }
    else if (z === 'hips') w = nur('Hips');
    else if (z === 'kopf') w = nur('Head');
    else if (z === 'hals') w = [[BI.get(B.Head), 0.7], [BI.get(B.Neck), 0.3]];
    else if (z === 'rock') { const r = nachAbstand(BEIN), u = clamp((M.rock[0] - q.y) / M.rock[1], 0, 1) * 0.75, s0 = r.reduce((a, x) => a + x[1], 0); w = [[BI.get(B.Hips), 1 - u], ...r.map(([b, x]) => [b, u * x / s0])]; }
    else if (z === 'becken') w = nachAbstand([...BEIN, 'Spine']);
    else if (z === 'arm') w = nachAbstand(['LeftArm', 'LeftForeArm', 'LeftHand', 'RightArm', 'RightForeArm', 'RightHand']);
    else if (z === 'schulter') { const sd = q.x > 0 ? 'Left' : 'Right', u = clamp((Math.abs(q.x) - M.schulter[0]) / (M.schulter[1] - M.schulter[0]), 0, 1);   // weicher Übergang Rumpf → Arm
      w = [[BI.get(B.Spine2), (1 - u) * 0.8], [BI.get(B.Neck), (1 - u) * 0.2], [BI.get(B[sd + 'Shoulder']), u * 0.6 * (1 - u) * 4 * 0.5 + 1e-6], [BI.get(B[sd + 'Arm']), u * u]]; }
    else if (z === 'halsWeich') { const u = clamp((q.y - M.hals[0]) / (M.hals[1] - M.hals[0]), 0, 1), us = u * u * (3 - 2 * u); w = [[BI.get(B.Head), us], [BI.get(B.Neck), (1 - us) * 0.6], [BI.get(B.Spine2), (1 - us) * 0.4]]; }
    else if (z === 'rumpf') w = nachAbstand(['Hips', 'Spine', 'Spine1', 'Spine2']);
    else w = nachAbstand(z === 'bein' ? BEIN : OBEN);
    const m = new Map(); for (const [b, x] of w) m.set(b, (m.get(b) || 0) + x);
    const l = [...m].sort((a, b) => b[1] - a[1]).slice(0, 4), sum = l.reduce((a, x) => a + x[1], 0);
    l.forEach(([b, x], i) => { si[v * 4 + i] = b; sw[v * 4 + i] = x / sum; });
  }
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  // Dreiecke weg, die Unterarm/Hand mit Rumpf oder Beinen verbinden (entstehen, wo die Hand in der Ausgangshaltung den Körper berührt)
  { const gruppe = i => { const n = BONES[si[i * 4]].name; return /ForeArm|Hand/.test(n) || (M.armSchnitt && /Arm$/.test(n) && P.getY(i) < M.armSchnitt * F) ? 1 : /Hips|Spine|UpLeg|Leg|Foot|Toe/.test(n) ? 2 : 0; };
    const idx = geo.index.array, neu = []; let weg = 0, q3 = new THREE.Vector3();
    const raus = M.weg ? new Uint8Array(N).map((_, i) => M.weg(q3.fromBufferAttribute(P, i).divideScalar(F)) ? 1 : 0) : null;   // Fehler im Modell herausschneiden
    for (let i = 0; i < idx.length; i += 3) { const g = [gruppe(idx[i]), gruppe(idx[i + 1]), gruppe(idx[i + 2])]; if ((g.includes(1) && g.includes(2)) || (raus && (raus[idx[i]] || raus[idx[i + 1]] || raus[idx[i + 2]]))) { weg++; continue; } neu.push(idx[i], idx[i + 1], idx[i + 2]); }
    geo.setIndex(neu); k.dreieckeWeg = weg; }
  const skeleton = new THREE.Skeleton(BONES);
  const mat = fm.material.clone(); mat.userData.outlineParameters = { visible: false };
  const mesh = new THREE.SkinnedMesh(geo, mat); mesh.bind(skeleton, new THREE.Matrix4()); mesh.frustumCulled = false; scene.add(mesh);
  k.model.traverse(o => { if (o.isMesh && o !== mesh) o.visible = false; });   // Modellpuppe ausblenden, Skelett bleibt
  // Schrei-Mund: aufgeklebt, folgt dem Kopf (ohne Masse: kein Mund)
  let mund = null, mundSetzen = () => {};
  if (M.mund) {
  const U = M.mund, PX = 4000, MX = U.x * F, MY = U.y * F;
  const can = document.createElement('canvas'); can.width = U.b * PX; can.height = U.h * PX; const g = can.getContext('2d');
  const tex = new THREE.CanvasTexture(can); tex.colorSpace = THREE.SRGBColorSpace;
  const tmp = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); tmp.updateMatrixWorld(true);
  const hit = new THREE.Raycaster(V(MX, MY, 2), V(0, 0, -1)).intersectObject(tmp)[0], mz = hit ? hit.point.z : 0.1 * F;
  const mg = new DecalGeometry(tmp, V(MX, MY, mz), new THREE.Euler(0, 0, U.dreh), V(U.b * F, U.h * F, 0.05 * F)), mn = mg.attributes.position.count;
  const ki = new Uint16Array(mn * 4), kw = new Float32Array(mn * 4); for (let i = 0; i < mn; i++) { ki[i * 4] = BI.get(B.Head); kw[i * 4] = 1; }
  mg.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(ki, 4)); mg.setAttribute('skinWeight', new THREE.Float32BufferAttribute(kw, 4));
  mund = new THREE.SkinnedMesh(mg, new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, roughness: 0.6 }));
  mund.material.userData.outlineParameters = { visible: false }; mund.bind(skeleton, new THREE.Matrix4()); mund.frustumCulled = false; mund.visible = false; scene.add(mund);
  let alt = -1;
  mundSetzen = function (o) {
    o = Math.round(clamp(o, 0, 1) * 40) / 40; mund.visible = o > 0.02 && mesh.visible; if (o === alt) return; alt = o; if (o <= 0.02) return;
    const w = can.width, yM = (U.h / 2 - (U.oben - U.y)) * PX, yE = (U.h / 2 - (U.ecke - U.y)) * PX, xl = w / 2 - U.hb * PX, xr = w / 2 + U.hb * PX;
    const unten = yM + (0.3 + 0.7 * o) * U.tief * PX, L = xl + (xr - xl) * 0.045 * o, R = xr - (xr - xl) * 0.045 * o, bz = 0.5 * U.hb * PX;
    const pfad = () => { g.beginPath(); g.moveTo(xl, yE); g.quadraticCurveTo(w / 2, yM * 2 - yE + 6, xr, yE); g.bezierCurveTo(R + 4, yE + (unten - yE) * 0.75, w / 2 + bz, unten, w / 2, unten); g.bezierCurveTo(w / 2 - bz, unten, L - 4, yE + (unten - yE) * 0.75, xl, yE); g.closePath(); };
    g.clearRect(0, 0, w, can.height); pfad(); g.fillStyle = '#5c1717'; g.fill(); g.save(); pfad(); g.clip();
    g.fillStyle = '#e46f7c'; g.beginPath(); g.ellipse(w / 2, unten + 8, bz * 1.1, 10 + 0.85 * U.tief * PX * o, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fbf6f2'; g.beginPath(); g.moveTo(xl, yE - 2); g.quadraticCurveTo(w / 2, yM * 2 - yE + 6, xr, yE - 2); g.lineTo(xr, yE + 9); g.quadraticCurveTo(w / 2, yM * 2 - yE + 17, xl, yE + 9); g.fill();
    g.restore(); pfad(); g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = '#2b0c08'; g.stroke(); tex.needsUpdate = true;
  };
  }
  // Augenlider (Blinzeln): aufgeklebt wie der Mund, folgen dem Kopf. zu = 0 offen … 1 geschlossen.
  let lider = null, lidSetzen = () => {};
  if (M.augen) {
    const E = M.augen, RAND = 1.3, CW = 128, CH = Math.max(32, Math.round(CW * E.h / E.b));
    const can = document.createElement('canvas'); can.width = CW; can.height = CH; const g = can.getContext('2d');
    const tex = new THREE.CanvasTexture(can); tex.colorSpace = THREE.SRGBColorSpace;
    const tmp = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); tmp.updateMatrixWorld(true);
    const teile = [E.l, E.r].map(([x, y]) => { const hit = new THREE.Raycaster(V(x * F, y * F, 2), V(0, 0, -1)).intersectObject(tmp)[0], z = hit ? hit.point.z : 0.1 * F;
      return new DecalGeometry(tmp, V(x * F, y * F, z), new THREE.Euler(0, 0, 0), V(E.b * F * RAND, E.h * F * RAND, 0.06 * F)); });
    const lg = new THREE.BufferGeometry(), pos = [], nor = [], uv = [];
    for (const t of teile) { pos.push(...t.attributes.position.array); nor.push(...t.attributes.normal.array); uv.push(...t.attributes.uv.array); }
    lg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); lg.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); lg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    const ln = pos.length / 3, ki = new Uint16Array(ln * 4), kw = new Float32Array(ln * 4); for (let i = 0; i < ln; i++) { ki[i * 4] = BI.get(B.Head); kw[i * 4] = 1; }
    lg.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(ki, 4)); lg.setAttribute('skinWeight', new THREE.Float32BufferAttribute(kw, 4));
    lider = new THREE.SkinnedMesh(lg, new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, roughness: 0.75 }));
    lider.material.userData.outlineParameters = { visible: false }; lider.bind(skeleton, new THREE.Matrix4()); lider.frustumCulled = false; lider.visible = false; scene.add(lider);
    const farbe = new THREE.Color(E.lid), dunkel = '#' + farbe.clone().multiplyScalar(0.45).getHexString(), hell = '#' + farbe.clone().lerp(new THREE.Color(1, 1, 1), 0.12).getHexString();
    let altZu = -1;
    lidSetzen = function (zu) {
      zu = Math.round(clamp(zu, 0, 1) * 12) / 12; lider.visible = zu > 0.01 && mesh.visible; if (zu === altZu) return; altZu = zu; if (zu <= 0.01) return;
      const rx = CW / 2 / RAND * 1.12, ry = CH / 2 / RAND * 1.18, cx = CW / 2, cy = CH / 2, kante = cy - ry + 2 * ry * zu;   // Lidkante wandert von oben nach unten
      g.clearRect(0, 0, CW, CH); g.save(); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.clip();
      const lid = () => { g.beginPath(); g.moveTo(0, 0); g.lineTo(CW, 0); g.lineTo(CW, kante - ry * 0.25); g.quadraticCurveTo(cx, kante + ry * 0.35, 0, kante - ry * 0.25); g.closePath(); };
      const gr = g.createLinearGradient(0, cy - ry, 0, kante); gr.addColorStop(0, E.lid); gr.addColorStop(1, hell); g.fillStyle = gr; lid(); g.fill();
      g.beginPath(); g.moveTo(cx - rx, kante - ry * 0.25); g.quadraticCurveTo(cx, kante + ry * 0.35, cx + rx, kante - ry * 0.25);
      g.lineWidth = Math.max(2, CH * 0.06); g.strokeStyle = dunkel; g.lineCap = 'round'; g.stroke(); g.restore(); tex.needsUpdate = true;
    };
  }
  // Kopf frei halten: Hand oder Ellbogen im (grossen) Kopf → Oberarm seitlich wegdrehen
  const KM = B.Head.worldToLocal(V(...M.kopf.c).multiplyScalar(F)), KR = M.kopf.r * F;
  function kopfFrei() {
    k.root.updateMatrixWorld(true); const _q = new THREE.Quaternion(), _p = new THREE.Quaternion();
    for (const s of ['Left', 'Right']) { const arm = B[s + 'Arm'];
      for (let i = 0; i < 16; i++) { if (i) k.root.updateMatrixWorld(true); const c = B.Head.localToWorld(KM.clone());
        const S = WP(arm), E = WP(B[s + 'ForeArm']), H = WP(B[s + 'Hand']), Mi = E.clone().lerp(H, 0.5);
        const ziel = H.distanceTo(c) < KR + 0.035 * F ? H : Mi.distanceTo(c) < KR + 0.04 * F ? Mi : E.distanceTo(c) < KR + 0.045 * F ? E : null; if (!ziel) break;
        const ax = c.clone().sub(S).cross(ziel.clone().sub(S)); if (ax.lengthSq() < 1e-10) ax.set(0, 0, 1); ax.normalize(); _q.setFromAxisAngle(ax, 4 * Math.PI / 180);
        const bw = arm.getWorldQuaternion(new THREE.Quaternion()); arm.parent.getWorldQuaternion(_p); arm.quaternion.copy(_p.invert().multiply(_q).multiply(bw)); } }
    k.root.updateMatrixWorld(true);
  }
  // Schwanz pro Bild: Punkte federn zur Ruhelage (Hüfte als Anker), schwingen bei Bewegung nach, wedeln leicht im Stand
  let schwanzSchritt = () => {};
  if (SK.length) {
    upd(); const n = SW.length, RB = SW.map(w => B.Hips.worldToLocal(w.clone())), LEN = SW.slice(1).map((w, i) => w.distanceTo(SW[i]));
    const RU = M.schwanz.ruhe ? M.schwanz.ruhe.map(p => V(...p).multiplyScalar(F)) : SW, RW = [SW[0].clone()];   // Ruheform mit den echten Gliedlängen
    for (let i = 1; i < n; i++) RW.push(RW[i - 1].clone().addScaledVector(RU[i].clone().sub(RU[i - 1]).normalize(), LEN[i - 1]));
    const OFF = RW.map(w => w.clone().sub(RW[0])), BR = SW.map(() => new THREE.Vector3()), _rq = new THREE.Quaternion();   // Ruheform in Blickrichtung der Figur (nicht der Hüfte: die dreht im Kampf weit)
    const LP = SK.map(b => b.position.clone()), pt = SW.map(w => w.clone()), alt = SW.map(w => w.clone()), R = SW.map(() => new THREE.Vector3());
    const _hq = new THREE.Quaternion(), _pq = new THREE.Quaternion(), _q = new THREE.Quaternion(), _d = new THREE.Vector3(), _r = new THREE.Vector3();
    let start = true, zeit = 0;
    schwanzSchritt = function (dt, gesp) {
      zeit += dt; const s = gesp ? -1 : 1; B.Hips.updateWorldMatrix(true, false); B.Hips.getWorldQuaternion(_hq);
      k.root.getWorldQuaternion(_rq);
      for (let i = 0; i < n; i++) { BR[i].copy(RB[i]); BR[i].x *= s; B.Hips.localToWorld(BR[i]); }
      for (let i = 0; i < n; i++) { R[i].copy(OFF[i]); R[i].x *= s; R[i].applyQuaternion(_rq).add(BR[0]); }
      if (start || pt[0].distanceTo(R[0]) > 0.5 * F) { for (let i = 0; i < n; i++) { pt[i].copy(R[i]); alt[i].copy(R[i]); } start = false; }
      const f = Math.min(2, dt * 60);
      for (let i = 1; i < n; i++) {
        const u = i / (n - 1), steif = 0.22 - 0.14 * u, wedel = Math.sin(zeit * 2.6 - i * 0.7) * 0.012 * F * u;
        _d.copy(pt[i]).sub(alt[i]).multiplyScalar(0.86); alt[i].copy(pt[i]);
        _r.copy(R[i]); _r.y += wedel; _r.x += wedel * 0.6 * s;
        pt[i].add(_d).addScaledVector(_r.sub(pt[i]), steif * f); pt[i].y -= 0.0006 * F * u * f;
      }
      pt[0].copy(R[0]);
      for (let i = 1; i < n; i++) { _d.copy(pt[i]).sub(pt[i - 1]); pt[i].copy(pt[i - 1]).addScaledVector(_d.normalize(), LEN[i - 1]); }
      for (let i = 0; i < SK.length; i++) {
        const b = SK[i]; b.position.copy(LP[i]); b.position.x *= s; b.quaternion.identity(); b.updateWorldMatrix(false, false);
        _q.setFromUnitVectors(_r.copy(BR[i + 1]).sub(BR[i]).normalize(), _d.copy(pt[i + 1]).sub(pt[i]).normalize());   // Richtung im Modell → jetzige Richtung
        b.parent.getWorldQuaternion(_pq); b.quaternion.copy(_pq.invert().multiply(_q).multiply(_hq)); b.updateWorldMatrix(false, false);
      }
    };
  }
  // Flügel pro Bild: Winkel kommen vom Spiel (schlagen = auf/ab, falten = nach hinten), Achsen im Rücken-Knochen gemessen.
  // Beide Seiten bewegen sich gleich (gespiegelt), darum passt es auch bei der spiegelverkehrten rechten Figur.
  let fluegelSchritt = () => {};
  if (FL) {
    upd(); const qs = B.Spine2.getWorldQuaternion(new THREE.Quaternion()).invert(), VOR = V(0, 0, 1).applyQuaternion(qs).normalize(), AUF = V(0, 1, 0).applyQuaternion(qs).normalize();
    const _a = new THREE.Quaternion(), _b = new THREE.Quaternion(), GR = Math.PI / 180;
    fluegelSchritt = function (w) {
      for (const f of FL) { const s = f.s;
        f.bs[0].quaternion.copy(_a.setFromAxisAngle(VOR, s * w.flap * GR)).multiply(_b.setFromAxisAngle(AUF, s * w.fold * GR));
        for (let i = 1; i < f.bs.length; i++) f.bs[i].quaternion.setFromAxisAngle(VOR, s * w.tip * GR * (i === 1 ? 1 : 0.6)); }
      k.root.updateMatrixWorld(true);
    };
  }
  // Kopf dauernd etwas gehoben (Haltung der Figur), nach dem Clip in jedem Bild
  const _hoch = M.kopfHoch ? (() => { upd(); const ax = V(1, 0, 0).applyQuaternion(B.Head.getWorldQuaternion(new THREE.Quaternion()).invert()).normalize(); return new THREE.Quaternion().setFromAxisAngle(ax, -M.kopfHoch * Math.PI / 180); })() : null;
  function kopfHaltung() { if (_hoch) { B.Head.quaternion.multiply(_hoch); k.root.updateMatrixWorld(true); } }
  // Ohne Hals: Kopf und Nacken drehen nur teilweise eigenständig, der Rest geht mit dem Oberkörper
  const steifQ = M.kopfSteif ? ['Neck', 'Head'].map(n => [B[n], B[n].quaternion.clone()]) : [], _sq = new THREE.Quaternion();
  function kopfSteif(gesp) { for (const [b, q0] of steifQ) { _sq.copy(q0); if (gesp) { _sq.y = -_sq.y; _sq.z = -_sq.z; } b.quaternion.slerp(_sq, M.kopfSteif); } if (steifQ.length) k.root.updateMatrixWorld(true); }
  // Körpergrösse im Verhältnis zur Modellpuppe (k.hoeheS)
  k.hipsBind = B.Hips.position.clone(); k.fuchsR = B.Hips.position.y / hipsAlt.y; if (kopfAlt) { upd(); k.hoeheS = WP(B.HeadTopEnd).y / kopfAlt; } k.ikS = M.ikS || k.fuchsR * 1.05;
  if (M.dick) k.dick = M.dick; if (M.abst) k.abstS = M.abst; if (M.reich) k.reichPlus = M.reich;
  return { mesh, mund, mundSetzen, lider, lidSetzen, kopfFrei, kopfSteif, schwanzSchritt, fluegelSchritt, hatFluegel: !!FL, kopfHaltung, ZONE, geo };
}
