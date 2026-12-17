#!/usr/bin/env -S node -r ts-node/register

import { readFileSync } from 'fs';
import { resolve } from 'path';
import type { Coordinate } from '../../util/util';

const input = readFileSync(resolve(__dirname, 'input'), 'utf-8');

function bfs(
  graph: Map<string, Set<string>>,
  start: string,
): Map<string, number> {
  const distances = new Map([[start, 0]]);
  const queue = [start];

  for (let i = 0; i < queue.length; i++) {
    const vertex = queue[i];
    const vertexDistance = distances.get(vertex) ?? 0;
    const neighbors = graph.get(vertex) ?? new Set<string>();

    for (const neighbor of neighbors) {
      if (!distances.has(neighbor)) {
        distances.set(neighbor, vertexDistance + 1);
        queue.push(neighbor);
      }
    }
  }

  return distances;
}

const graph = input
  .trim()
  .split('\n')
  .reduce((map, line) => {
    const [vertex, neighborList] = line.split('-');
    const neighbors = new Set(neighborList.split(','));
    const knownNeighbors = map.get(vertex) ?? new Set<string>();
    map.set(vertex, knownNeighbors.union(neighbors));

    for (const neighbor of neighbors) {
      const neighborNeighbors = map.get(neighbor);

      if (neighborNeighbors) {
        neighborNeighbors.add(vertex);
      } else {
        map.set(neighbor, new Set([vertex]));
      }
    }

    return map;
  }, new Map<string, Set<string>>());

const vertices = Array.from(graph.keys());
const corners = vertices.filter((key) => graph.get(key)?.size === 2);
const a = corners[0];
const aDistances = bfs(graph, a);

const b = corners.reduce((farthest, corner) => {
  const distance = aDistances.get(corner) ?? 0;
  const farthestDistance = aDistances.get(farthest) ?? 0;
  return distance > farthestDistance ? corner : farthest;
});

const [c, d] = corners.filter((corner) => corner !== a && corner !== b);

const cornerDistances = {
  a: aDistances,
  b: bfs(graph, b),
  c: bfs(graph, c),
  d: bfs(graph, d),
};

const abDistance = aDistances.get(b) ?? 0;
const target = abDistance / 2;

const center = vertices.find((vertex) =>
  Object.values(cornerDistances).every(
    (distanceMap) => distanceMap.get(vertex) === target,
  ),
);

console.log(center);

function locate(id: string): Coordinate {
  const dA = cornerDistances.a.get(id) ?? 0;
  const dC = cornerDistances.c.get(id) ?? 0;
  const col = (dA - dC + target) / 2;
  const row = dA - col;
  return [row, col];
}

type Orientation = readonly [number, number, number, number];

const orientations: ReadonlyArray<Orientation> = [
  [1, 0, 0, 1],
  [-1, 0, 0, 1],
  [1, 0, 0, -1],
  [-1, 0, 0, -1],
  [0, 1, 1, 0],
  [0, -1, 1, 0],
  [0, 1, -1, 0],
  [0, -1, -1, 0],
];

function orient(orientation: Orientation, [row, col]: Coordinate): Coordinate {
  return [
    orientation[0] * row + orientation[1] * col,
    orientation[2] * row + orientation[3] * col,
  ];
}

const anchors: Record<string, Coordinate> = {
  '1': [47, 30],
  '2': [29, 59],
  '3': [56, 35],
};

type PlaceLookup = (id: string) => Coordinate;

function placeFor(orientation: Orientation): PlaceLookup {
  const [row1, col1] = orient(orientation, locate('1'));
  const shift: Coordinate = [anchors['1'][0] - row1, anchors['1'][1] - col1];

  return (id: string): Coordinate => {
    const [row, col] = orient(orientation, locate(id));
    return [row + shift[0], col + shift[1]];
  };
}

const matches = orientations
  .map((orientation) => placeFor(orientation))
  .filter((place) =>
    ['2', '3'].every((id) => {
      const [row, col] = place(id);
      return row === anchors[id][0] && col === anchors[id][1];
    }),
  );

if (matches.length !== 1) {
  throw new Error(
    `expected exactly 1 matching orientation, got ${matches.length}`,
  );
}

console.log(matches[0]('2026').join(','));
