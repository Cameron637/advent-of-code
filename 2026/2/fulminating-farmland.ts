#!/usr/bin/env -S node -r ts-node/register

import { readFileSync } from 'fs';
import { resolve } from 'path';

const PATHS = {
  r: 'oygbvr',
  o: 'ygbvro',
  y: 'gbvroy',
  g: 'bvroyg',
  b: 'vroygb',
  v: 'roygbv',
} as const;

type Color = keyof typeof PATHS;
const pathKeys: Color[] = Object.keys(PATHS) as Color[];

function distance(start: Color, end: Color): number {
  return PATHS[start].indexOf(end) + 1;
}

function totalDistance(start: Color, steps: Color[]): number {
  let total = 0;
  let current = start;

  for (const step of steps) {
    total += distance(current, step);
    current = step;
  }

  return total;
}

function elongate(program: Color[], start: Color): Color[] {
  const elongated: Color[] = [];
  let current: Color = start;

  for (let i = 0; i < pathKeys.length; i++) {
    elongated.push(...program.filter((step) => step === current));
    current = PATHS[current][PATHS[current].length - 2] as Color;
  }

  return elongated;
}

const program: Color[] = readFileSync(resolve(__dirname, 'input'), 'utf-8')
  .trim()
  .split('') as Color[];

console.log(program.join(''));
console.log(totalDistance('r', program));
console.log(elongate(program, 'r').join(''));
console.log(totalDistance('r', elongate(program, 'r')));
