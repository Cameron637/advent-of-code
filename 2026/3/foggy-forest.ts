#!/usr/bin/env -S node -r ts-node/register

import { readFileSync } from 'fs';
import { resolve } from 'path';
import { Coordinate, toCoordinate, toIndex } from '../../util/util';

function getTreeCoordinates(forest: string, columns: number): Coordinate[] {
  const coordinates: Coordinate[] = [];

  for (let i = 0; i < forest.length; i++) {
    if (forest[i] === '#') {
      coordinates.push(toCoordinate(columns, i));
    }
  }

  return coordinates;
}

function countGridAlignedSquares(forest: string, columns: number): number {
  const trees = getTreeCoordinates(forest, columns);
  let diagonalCount = 0;

  for (let i = 0; i < trees.length; i++) {
    const [iRow, iCol] = trees[i];

    for (let j = i + 1; j < trees.length; j++) {
      const [jRow, jCol] = trees[j];

      if (
        Math.abs(jRow - iRow) === Math.abs(jCol - iCol) &&
        forest[toIndex(columns, [iRow, jCol])] === '#' &&
        forest[toIndex(columns, [jRow, iCol])] === '#'
      ) {
        diagonalCount++;
      }
    }
  }

  return diagonalCount / 2;
}

// corners are in doubled coordinates, so they must be even and in range
function hasCorners(
  rows: number,
  columns: number,
  doubledRow: number,
  doubledCol: number,
): boolean {
  // bitwise fanciness, returns true only when at least one of the numbers lowest bits is 1, meaning it's not even.
  if ((doubledRow | doubledCol) & 1) {
    return false;
  }

  const row = doubledRow / 2;
  const col = doubledCol / 2;

  return (
    row >= 0 &&
    row < rows &&
    col >= 0 &&
    col < columns &&
    forest[toIndex(columns, [row, col])] === '#'
  );
}

function countAllSquares(forest: string, columns: number): number {
  const rows = forest.length / columns;
  const trees = getTreeCoordinates(forest, columns);
  let diagonalCount = 0;

  for (let i = 0; i < trees.length; i++) {
    const [iRow, iCol] = trees[i];

    for (let j = i + 1; j < trees.length; j++) {
      const [jRow, jCol] = trees[j];
      const rowSum = iRow + jRow;
      const colSum = iCol + jCol;
      const rowDiff = jRow - iRow;
      const colDiff = jCol - iCol;

      if (
        hasCorners(rows, columns, rowSum - colDiff, colSum + rowDiff) &&
        hasCorners(rows, columns, rowSum + colDiff, colSum - rowDiff)
      ) {
        diagonalCount++;
      }
    }
  }

  return diagonalCount / 2;
}

const input = readFileSync(resolve(__dirname, 'input'), 'utf-8');
const columns = input.indexOf('\n');
const forest = input.replaceAll('\n', '');
console.log(countGridAlignedSquares(forest, columns));
console.log(countAllSquares(forest, columns));
