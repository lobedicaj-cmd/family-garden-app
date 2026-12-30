// Family Garden pets: four animals, four growth stages.
// petSVG(species, stage, {size}) returns an <svg> string; size is its height in px.
// species: 'puppy' | 'kitten' | 'bunny' | 'panda'
// stage:   0 Baby, 1 Little, 2 Big, 3 Grown
// Everything has a dark outline so it still reads on the tablet's grayscale (Ink Paper) mode.

const OUT = '#1F2D3A';
const SW = 3.2;
const PINK = '#F7B0B8';
const CHEEK = '#F6A29A';

export const SPECIES = {
  puppy:  { name: 'Puppy',  stages: ['Baby pup', 'Little pup', 'Big pup', 'Grown dog'],
            fur: '#EDB97F', light: '#FFF3E0', dark: '#A86E38' },
  kitten: { name: 'Kitten', stages: ['Baby kitten', 'Little kitten', 'Big kitten', 'Grown cat'],
            fur: '#A9B5C6', light: '#F8FAFD', dark: '#6F7D91' },
  bunny:  { name: 'Bunny',  stages: ['Baby bunny', 'Little bunny', 'Big bunny', 'Grown rabbit'],
            fur: '#FBF6EF', light: '#FFFFFF', dark: '#D9CFC2' },
  panda:  { name: 'Panda',  stages: ['Baby cub', 'Little cub', 'Big cub', 'Grown panda'],
            fur: '#FFFFFF', light: '#FFFFFF', dark: '#2E333B' },
};

export const STAGE_NAMES = ['Baby', 'Little', 'Big', 'Grown'];

// Proportions change as the pet matures: the head gets relatively smaller,
// the body longer, the eyes smaller and higher, the snout and ears longer.
const ST = [
  { k: 0.80, headR: 44, bodyH: 34, bodyW: 30, eyeR: 8.2, eyeDy: 0.16, snout: 0.30, ear: 0.70, foot: 10.5, tail: 0.65 },
  { k: 0.89, headR: 40, bodyH: 46, bodyW: 33, eyeR: 7.2, eyeDy: 0.11, snout: 0.35, ear: 0.84, foot: 11.5, tail: 0.82 },
  { k: 0.96, headR: 36, bodyH: 58, bodyW: 36, eyeR: 6.3, eyeDy: 0.06, snout: 0.40, ear: 0.98, foot: 12.5, tail: 1.0 },
  { k: 1.02, headR: 33, bodyH: 70, bodyW: 39, eyeR: 5.6, eyeDy: 0.02, snout: 0.45, ear: 1.10, foot: 13.5, tail: 1.15 },
];

const GY = 204; // ground line
const VB = [36, 18, 142, 198]; // tight frame around the tallest pet (grown rabbit)
const f = (n) => Math.round(n * 10) / 10;

function el(cx, cy, rx, ry, fill, { stroke = true, rot = 0, extra = '' } = {}) {
  const t = rot ? ` transform="rotate(${f(rot)} ${f(cx)} ${f(cy)})"` : '';
  const s = stroke ? ` stroke="${OUT}" stroke-width="${SW}"` : '';
  return `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}"${s}${t}${extra}/>`;
}
function path(d, fill, { stroke = true, sw = SW, cap = 'round' } = {}) {
  const s = stroke ? ` stroke="${OUT}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="${cap}"` : '';
  return `<path d="${d}" fill="${fill}"${s}/>`;
}
function line(d, color, w) {
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

export function petSVG(species, stage, { size = 200, title } = {}) {
  const sp = SPECIES[species];
  const p = ST[Math.max(0, Math.min(3, stage))];
  const { headR: R, bodyH, bodyW } = p;
  const isPanda = species === 'panda';

  const bodyBottom = GY - 4;
  const bodyTop = bodyBottom - bodyH;
  const bcy = bodyBottom - bodyH / 2;
  const hx = 100;
  const hy = bodyTop - R * 0.62;
  const limb = isPanda ? sp.dark : sp.fur;

  const back = [];   // drawn behind the head
  const front = [];  // drawn over the head

  // ground shadow
  back.push(`<ellipse cx="100" cy="${GY + 1}" rx="${f(bodyW * 1.45)}" ry="6" fill="${OUT}" opacity="0.10"/>`);

  // tail
  const tx = 100 + bodyW;
  if (species === 'puppy') {
    back.push(el(tx + 4 * p.tail, bcy - 2, 6.5 * p.tail, 13 * p.tail, sp.fur, { rot: 38 }));
  } else if (species === 'kitten') {
    const d = `M ${f(100 + bodyW * 0.6)} ${f(bodyBottom - 6)} C ${f(tx + 20 * p.tail)} ${f(bodyBottom - 2)} ${f(tx + 28 * p.tail)} ${f(bcy - 8)} ${f(tx + 14 * p.tail)} ${f(bcy - 28 * p.tail)}`;
    back.push(line(d, OUT, 9 * p.tail + SW * 2));
    back.push(line(d, sp.fur, 9 * p.tail));
  } else if (species === 'bunny') {
    back.push(`<circle cx="${f(tx - 2)}" cy="${f(bodyBottom - bodyH * 0.28)}" r="${f(8.5 * p.tail)}" fill="#FFFFFF" stroke="${OUT}" stroke-width="${SW}"/>`);
  } else {
    back.push(`<circle cx="${f(tx - 3)}" cy="${f(bodyBottom - bodyH * 0.25)}" r="${f(6 * p.tail)}" fill="#FFFFFF" stroke="${OUT}" stroke-width="${SW}"/>`);
  }

  // body
  back.push(el(100, bcy, bodyW, bodyH / 2 + 2, sp.fur));
  if (!isPanda) back.push(el(100, bcy + bodyH * 0.1, bodyW * 0.6, bodyH * 0.34, sp.light, { stroke: false }));
  // feet
  for (const s of [-1, 1]) back.push(el(100 + s * bodyW * 0.5, GY - 3, p.foot, p.foot * 0.62, limb));
  // arms
  for (const s of [-1, 1]) back.push(el(100 + s * bodyW * 0.8, bcy - bodyH * 0.04, Math.max(6.5, bodyW * 0.21), Math.max(9, bodyH * 0.22), limb, { rot: s * 22 }));

  // bamboo sprig for the grown panda (held by the right arm)
  if (species === 'panda' && stage === 3) {
    const bx = 100 + bodyW * 0.95, by = bcy - bodyH * 0.1;
    back.push(line(`M ${f(bx - 4)} ${f(by + 18)} L ${f(bx + 10)} ${f(by - 34)}`, OUT, 7.5));
    back.push(line(`M ${f(bx - 4)} ${f(by + 18)} L ${f(bx + 10)} ${f(by - 34)}`, '#7CC47F', 4.5));
    back.push(path(`M ${f(bx + 8)} ${f(by - 26)} q 16 -8 22 2 q -14 6 -22 -2 Z`, '#5DB063', { sw: 2.2 }));
    back.push(path(`M ${f(bx + 6)} ${f(by - 16)} q -16 -6 -20 4 q 12 4 20 -4 Z`, '#5DB063', { sw: 2.2 }));
    back.push(el(100 + bodyW * 0.8, bcy - bodyH * 0.04, Math.max(6.5, bodyW * 0.21), Math.max(9, bodyH * 0.22), limb, { rot: 22 }));
  }

  // ears that sit behind the head
  if (species === 'kitten') {
    for (const s of [-1, 1]) {
      const a = [hx + s * R * 0.98, hy - R * 0.3];
      const b = [hx + s * R * 0.82, hy - R * (0.98 + 0.42 * p.ear)];
      const c = [hx + s * R * 0.22, hy - R * 0.9];
      back.push(path(`M ${f(a[0])} ${f(a[1])} L ${f(b[0])} ${f(b[1])} L ${f(c[0])} ${f(c[1])} Z`, sp.fur));
      const ia = [hx + s * R * 0.84, hy - R * 0.42], ib = [hx + s * R * 0.78, hy - R * (0.92 + 0.32 * p.ear)], ic = [hx + s * R * 0.38, hy - R * 0.86];
      back.push(path(`M ${f(ia[0])} ${f(ia[1])} L ${f(ib[0])} ${f(ib[1])} L ${f(ic[0])} ${f(ic[1])} Z`, PINK, { stroke: false }));
    }
  } else if (species === 'bunny') {
    // baby ears flop out to the sides; they stand up as the bunny matures
    const tilt = [64, 36, 14, 7][stage];
    const len = R * 0.66 * p.ear + R * 0.18;
    for (const s of [-1, 1]) {
      const bx = hx + s * R * 0.4, by = hy - R * 0.8;
      const rot = s * tilt;
      back.push(`<g transform="rotate(${rot} ${f(bx)} ${f(by)})">` +
        el(bx, by - len * 0.85, R * 0.25, len, sp.fur) +
        el(bx, by - len * 0.85, R * 0.12, len * 0.72, PINK, { stroke: false }) + `</g>`);
    }
  } else if (species === 'panda') {
    for (const s of [-1, 1]) back.push(`<circle cx="${f(hx + s * R * 0.8)}" cy="${f(hy - R * 0.76)}" r="${f(R * (0.26 + 0.04 * p.ear))}" fill="${sp.dark}" stroke="${OUT}" stroke-width="${SW}"/>`);
  }

  // head
  const head = el(hx, hy, R * 1.1, R, sp.fur);

  // face
  const ey = hy + R * p.eyeDy;
  const ex = R * 0.42;
  if (species === 'puppy' || isPanda) {
    front.push(el(hx, hy + R * 0.36, R * p.snout * 1.05, R * p.snout * 0.66, isPanda ? '#FFFFFF' : sp.light, { stroke: false }));
  }
  if (isPanda) {
    for (const s of [-1, 1]) front.push(el(hx + s * ex * 1.02, ey + 1, p.eyeR * 1.85, p.eyeR * 1.42, sp.dark, { stroke: false, rot: s * -28 }));
  }
  for (const s of [-1, 1]) {
    const cx = hx + s * ex;
    if (isPanda) front.push(`<circle cx="${f(cx)}" cy="${f(ey)}" r="${f(p.eyeR * 0.9)}" fill="#FFFFFF"/>`);
    front.push(`<circle cx="${f(cx)}" cy="${f(ey)}" r="${f(isPanda ? p.eyeR * 0.66 : p.eyeR)}" fill="${OUT}"/>`);
    front.push(`<circle cx="${f(cx - p.eyeR * 0.3)}" cy="${f(ey - p.eyeR * 0.35)}" r="${f(p.eyeR * 0.36)}" fill="#FFFFFF"/>`);
    front.push(`<circle cx="${f(cx + p.eyeR * 0.28)}" cy="${f(ey + p.eyeR * 0.3)}" r="${f(p.eyeR * 0.16)}" fill="#FFFFFF"/>`);
    front.push(el(hx + s * R * 0.7, hy + R * 0.34, R * 0.14, R * 0.09, CHEEK, { stroke: false, extra: ' opacity="0.85"' }));
  }
  // nose + mouth
  const ny = hy + R * 0.24;
  const noseFill = (species === 'kitten' || species === 'bunny') ? '#F08C9A' : OUT;
  front.push(path(`M ${f(hx - R * 0.1)} ${f(ny)} Q ${f(hx)} ${f(ny - R * 0.05)} ${f(hx + R * 0.1)} ${f(ny)} Q ${f(hx)} ${f(ny + R * 0.12)} ${f(hx - R * 0.1)} ${f(ny)} Z`, noseFill, { sw: 1.6 }));
  const m = R * 0.12, my = ny + R * 0.08;
  front.push(line(`M ${f(hx - m)} ${f(my + R * 0.04)} Q ${f(hx - m / 2)} ${f(my + R * 0.13)} ${f(hx)} ${f(my)} Q ${f(hx + m / 2)} ${f(my + R * 0.13)} ${f(hx + m)} ${f(my + R * 0.04)}`, OUT, 2.6));

  // whiskers grow with the kitten
  if (species === 'kitten') {
    const wl = R * (0.22 + 0.08 * stage);
    for (const s of [-1, 1]) {
      const x0 = hx + s * R * 0.8;
      front.push(line(`M ${f(x0)} ${f(ny + 1)} l ${f(s * wl)} ${f(-3)}`, OUT, 1.8));
      front.push(line(`M ${f(x0)} ${f(ny + 7)} l ${f(s * wl)} ${f(3)}`, OUT, 1.8));
    }
    if (stage >= 2) {
      for (const dx of [-R * 0.22, 0, R * 0.22]) front.push(line(`M ${f(hx + dx)} ${f(hy - R * 0.93)} l 0 ${f(R * 0.2)}`, sp.dark, 3.4));
    }
  }

  // floppy puppy ears sit over the head
  if (species === 'puppy') {
    for (const s of [-1, 1]) front.push(el(hx + s * R * 0.98, hy - R * 0.02, R * 0.3, R * 0.52 * p.ear + R * 0.08, sp.dark, { rot: s * -16 }));
  }

  // baby curl on top of the head
  if (stage === 0 && species !== 'bunny') {
    front.push(line(`M ${f(hx - 2)} ${f(hy - R + 1)} c -2 -8 8 -12 9 -5 c 1 4 -4 5 -5 2`, OUT, 2.8));
  }

  // puppy collar (Big) and tag (Grown)
  if (species === 'puppy' && stage >= 2) {
    const cy = hy + R * 0.98;
    front.push(line(`M ${f(hx - R * 0.62)} ${f(cy - 4)} Q ${f(hx)} ${f(cy + 8)} ${f(hx + R * 0.62)} ${f(cy - 4)}`, OUT, 8.4));
    front.push(line(`M ${f(hx - R * 0.62)} ${f(cy - 4)} Q ${f(hx)} ${f(cy + 8)} ${f(hx + R * 0.62)} ${f(cy - 4)}`, '#E2574C', 5));
    if (stage === 3) front.push(`<circle cx="${hx}" cy="${f(cy + 8)}" r="6" fill="#F6C343" stroke="${OUT}" stroke-width="2.2"/>`);
  }

  const t = title ? `<title>${title}</title>` : '';
  const g = `<g transform="translate(100 ${GY}) scale(${p.k}) translate(-100 ${-GY})">${back.join('')}${head}${front.join('')}</g>`;
  // one shared frame for every pet and stage, so sizes stay comparable side by side
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${f(size * VB[2] / VB[3])}" height="${size}" viewBox="${VB.join(' ')}" role="img">${t}${g}</svg>`;
}
