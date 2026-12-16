#!/usr/bin/env -S node -r ts-node/register

import { readFileSync } from 'fs';
import { resolve } from 'path';

const input = readFileSync(resolve(__dirname, 'input'), 'utf-8');

function append(value: string, a: string): string {
  return String(BigInt(`${value}${a}`));
}

function multiply(value: string, a: string): string {
  return String(BigInt(value) * BigInt(a));
}

function divide(value: string, a: string): string {
  return String(BigInt(value) / BigInt(a));
}

function replace(value: string, a: string, b: string): string {
  return value.replaceAll(a, b);
}

function octal(value: string): string {
  return BigInt(value).toString(8);
}

function backspace(value: string): string {
  return value.slice(0, -1) || '0';
}

const patterns = [
  '(?<append>\\[(?<a>\\d+)\\])',
  '(?<multiply>\\[\\*(?<a>\\d+)\\])',
  '(?<divide>\\[/(?<a>\\d+)\\])',
  '(?<replace>\\[(?<a>\\d+)->(?<b>\\d+)\\])',
  '(?<oct>\\[oct\\])',
  '(?<bksp>\\[bksp\\])',
];

const matches = input.matchAll(new RegExp(patterns.join('|'), 'g'));
type Button = (value: string) => string;

function reachableSum(buttons: Button[]): string {
  let reached = new Set(['0']);
  let frontier = new Set(['0']);

  for (let i = 0; i < 3; i++) {
    const results = new Set(
      [...frontier].flatMap((value) => buttons.map((button) => button(value))),
    );

    reached = reached.union(results);
    frontier = results;
  }

  return String([...reached].reduce((sum, value) => sum + BigInt(value), 0n));
}

function maxReachableSum(buttons: Button[]): string {
  let frontier = new Set(['0']);
  let visited = new Set(['0']);

  while (frontier.size > 0) {
    const results = new Set(
      [...frontier]
        .flatMap((value) => buttons.map((button) => button(value)))
        .filter((value) => value.length < 5 && !visited.has(value)),
    );

    visited = visited.union(results);
    frontier = results;
  }

  return String([...visited].reduce((sum, value) => sum + BigInt(value), 0n));
}

const buttons = [...matches]
  .map(({ groups }) => {
    if (groups?.append) {
      return (value: string) => append(value, groups.a);
    } else if (groups?.multiply) {
      return (value: string) => multiply(value, groups.a);
    } else if (groups?.divide) {
      return (value: string) => divide(value, groups.a);
    } else if (groups?.replace) {
      return (value: string) => replace(value, groups.a, groups.b);
    } else if (groups?.oct) {
      return (value: string) => octal(value);
    } else if (groups?.bksp) {
      return (value: string) => backspace(value);
    }
  })
  .filter((button): button is Button => Boolean(button));

console.log(reachableSum(buttons));
console.log(maxReachableSum(buttons));
