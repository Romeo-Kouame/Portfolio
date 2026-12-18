import { describe, expect, it } from 'vitest';
import { brickShape, modelFor, modelSvg, sortBricks, stagesFor, viewBox, type BrickSpec } from '@/components/brick/geometry';
import { colorOf, inventory, partKey } from '@/lib/parts';
import type { Skill } from '@/lib/types';

const brick = (spec: Partial<BrickSpec> = {}): BrickSpec => ({ x: 0, y: 0, z: 0, w: 2, d: 2, color: 'red', ...spec });

/** Every number written in a path. */
const numbers = (path: string) => (path.match(/-?\d*\.?\d+/g) || []).map(Number);

describe('brick geometry', () => {
  it('writes path numbers to a tenth, without trailing zeros', () => {
    const shape = brickShape(brick(), 28);
    for (const path of [shape.left, shape.right, shape.top, shape.studSides, shape.studTops]) {
      expect(path).not.toMatch(/\.\d\d/);
      expect(path).not.toMatch(/\.0(?!\d)/);
      for (const value of numbers(path)) expect(Number.isFinite(value)).toBe(true);
    }
  });

  it('draws one stud per stud position, each a closed subpath', () => {
    const shape = brickShape(brick({ w: 4, d: 2 }), 20);
    expect(shape.studSides.match(/[Mm]/g)).toHaveLength(8);
    expect(shape.studTops.match(/[Mm]/g)).toHaveLength(8);
    expect(shape.studSides.match(/z/g)).toHaveLength(8);
    // Only the first stud starts at an absolute point; the others move from it.
    expect(shape.studSides.match(/M/g)).toHaveLength(1);
  });

  it('paints back to front and bottom to top', () => {
    const front = brick({ x: 4, y: 4 });
    const back = brick({ x: 0, y: 0 });
    const above = brick({ x: 0, y: 0, z: 1 });
    expect(sortBricks([above, front, back])).toEqual([back, front, above]);
  });

  it('frames the hovering piece inside the drawing', () => {
    const settled = viewBox([brick()], 20, 0).split(' ').map(Number);
    const hovering = viewBox([brick({ state: 'new' })], 20, 3)
      .split(' ')
      .map(Number);
    // Lifting the piece makes the drawing taller, upwards.
    expect(hovering[3]).toBeGreaterThan(settled[3]);
    expect(hovering[1]).toBeLessThan(settled[1]);
  });

  it('gives every key the same model, and different keys different ones', () => {
    expect(modelFor('Polo ESATIC')).toEqual(modelFor('polo esatic'));
    expect(modelFor('Polo ESATIC')).not.toEqual(modelFor('AUKAZ'));
  });

  it('builds a model in three steps, the last one complete', () => {
    const stages = stagesFor('polo-esatic');
    expect(stages).toHaveLength(3);
    expect(stages[0].filter((b) => b.state === 'new')).toHaveLength(1);
    expect(stages[2].length).toBeGreaterThan(stages[0].length);
    for (const stage of stages) expect(stage.some((b) => b.state === 'new')).toBe(true);
  });

  it('writes a standalone drawing for the share image', () => {
    const svg = modelSvg(modelFor('AUKAZ'), { unit: 20, width: 480 });
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
    expect(svg).not.toContain('var(--');
  });
});

describe('parts inventory', () => {
  const skills = [
    { name: 'Django', category: 'backend' },
    { name: 'PostgreSQL', category: 'database' },
    { name: 'Figma', category: 'design' },
    { name: 'Rust', category: 'unknown' },
  ] as Skill[];

  it('keys technologies safely for attribute lists', () => {
    expect(partKey('C# / .NET')).toBe('c#-net');
    expect(partKey('Node.js')).toBe('node-js');
    expect(partKey('  Électron ')).toBe('electron');
  });

  it('colours each part by its area, unknown areas in plate grey', () => {
    expect(colorOf({ category: 'backend' })).toBe('blue');
    expect(colorOf({ category: 'unknown' })).toBe('plate');
  });

  it('counts the projects using each part and names them, most used first', () => {
    const parts = inventory(skills, [
      { tags: ['Django', 'PostgreSQL'], name: 'Polo ESATIC' },
      { tags: ['Django REST Framework'], name: 'AUKAZ' },
      { tags: ['Laravel'] },
    ]);
    const django = parts.find((part) => part.name === 'Django');
    expect(django?.count).toBe(2);
    expect(django?.sets).toEqual(['Polo ESATIC', 'AUKAZ']);
    expect(parts[0].name).toBe('Django');
    expect(parts.find((part) => part.name === 'Figma')?.count).toBe(0);
  });
});
