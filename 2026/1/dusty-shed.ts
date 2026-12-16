#!/usr/bin/env -S node -r ts-node/register

import { readFileSync } from 'fs';
import { resolve } from 'path';

const ids: number[] = readFileSync(resolve(__dirname, 'input'), 'utf-8')
  .split('\n')
  .map(Number);

function getCounts(nums: number[]): Map<number, number> {
  return nums.reduce((acc, num) => {
    acc.set(num, (acc.get(num) ?? 0) + 1);
    return acc;
  }, new Map<number, number>());
}

function top3(nums: number[]): [number, number, number] {
  const counts = getCounts(nums);
  const sorted = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  return [sorted[0][0], sorted[1][0], sorted[2][0]];
}

function bottom3(nums: number[]): [number, number, number] {
  const counts = getCounts(nums);
  const sorted = Array.from(counts.entries()).sort((a, b) => a[1] - b[1]);
  return [sorted[0][0], sorted[1][0], sorted[2][0]];
}

function product(nums: number[]): number {
  return nums.reduce((acc, val) => acc * val, 1);
}

console.log(ids);
console.log(top3(ids));
console.log(product(top3(ids)));
console.log(bottom3(ids));
console.log(product(bottom3(ids)));
