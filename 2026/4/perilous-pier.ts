#!/usr/bin/env -S node -r ts-node/register

import { readFileSync } from 'fs';
import { resolve } from 'path';

type Color = 'r' | 'o' | 'y' | 'g' | 'b' | 'v';
type LegibleBarcode = Color[];
type IllegibleBarcode = (Color | '?')[];
type Barcode = LegibleBarcode | IllegibleBarcode;

function cost(barcode: Barcode): number {
  for (let period = 1; period <= barcode.length; period++) {
    const slot: Barcode = Array.from({ length: period }, () => '?');
    let ok = true;

    for (let i = 0; i < barcode.length && ok; i++) {
      if (barcode[i] !== '?') {
        const j = i % period;

        if (slot[j] === '?') {
          slot[j] = barcode[i];
        } else if (slot[j] !== barcode[i]) {
          ok = false;
        }
      }
    }

    if (ok) {
      return period;
    }
  }

  return barcode.length;
}

const input = readFileSync(resolve(__dirname, 'input'), 'utf-8');

const barcodes: Barcode[] = input
  .trim()
  .split('\n')
  .map((line) => line.split('') as Barcode);

const total = barcodes.reduce((sum, barcode) => sum + cost(barcode), 0);
console.log(total);

const largeBarcode: Barcode = input
  .trim()
  .replaceAll('\n', '')
  .split('') as Barcode;

console.log(cost(largeBarcode));
