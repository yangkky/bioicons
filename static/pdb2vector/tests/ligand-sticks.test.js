import assert from 'node:assert/strict';
import test from 'node:test';

import { NORD_COLORS, NORD_GROUPS, NORD_PALETTE, PALETTES, contrastingTextColor, normalizeHexColor } from '../js/colors.js';
import { rasterize } from '../js/render.js';
import { buildScene } from '../js/scene.js';
import { buildModel, ligandKey } from '../js/structure.js';
import { STYLE_DEFAULTS, vectorize } from '../js/vectorize.js';

const parsed = {
  atoms: [
    { het: true, name: 'C1', resn: 'LIG', chain: 'Z', resi: 1, icode: '', x: 0, y: 0, z: 0, b: 0, elem: 'C' },
    { het: true, name: 'O1', resn: 'LIG', chain: 'Z', resi: 1, icode: '', x: 1.25, y: 0, z: 0, b: 0, elem: 'O' },
    { het: true, name: 'N1', resn: 'LIG', chain: 'Z', resi: 1, icode: '', x: 0, y: 1.35, z: 0, b: 0, elem: 'N' },
  ],
  ss: [],
  entities: {},
  title: 'Test ligand',
};

test('hex colors normalize short, bare, and lowercase inputs', () => {
  assert.equal(normalizeHexColor('e69f00'), '#E69F00');
  assert.equal(normalizeHexColor('#abc'), '#AABBCC');
  assert.equal(normalizeHexColor('not-a-color'), null);
});

test('the complete official Nord palette is available', () => {
  assert.equal(NORD_GROUPS.length, 4);
  assert.equal(NORD_COLORS.length, 16);
  assert.equal(NORD_COLORS[0].hex, '#2E3440');
  assert.equal(NORD_COLORS[15].hex, '#B48EAD');
  assert.deepEqual(PALETTES.nord, NORD_PALETTE);
  assert.equal(contrastingTextColor('#2E3440'), '#ECEFF4');
  assert.equal(contrastingTextColor('#ECEFF4'), '#2E3440');
});

test('outline defaults match the figure style', () => {
  assert.equal(STYLE_DEFAULTS.outlineWidth, 0.5);
  assert.equal(STYLE_DEFAULTS.outlineColor, '#3B4252');
  assert.equal(STYLE_DEFAULTS.backOutline, false);
});

test('stick ligands create cylinders, caps, and custom-colored labels', () => {
  const model = buildModel(parsed);
  const key = ligandKey(model.residues[0]);
  const scene = buildScene(model, {
    mode: 'cartoon',
    ligands: true,
    ligandStyle: 'stick',
    ligandRadius: 0.2,
    ligandColors: { [key]: '#ff0000' },
  });

  assert.ok(scene.mesh.triLabel.length > 0, 'expected cylinder triangles');
  assert.equal(scene.spheres.r.length, 3, 'expected one cap sphere per atom');
  assert.equal(scene.labels.find((label) => label.kind === 'ligand').color, '#ff0000');

  const image = rasterize(scene, [1, 0, 0, 0, 1, 0, 0, 0, 1], { size: 400 });
  const result = vectorize(image, scene, { outlineWidth: 1 });
  assert.match(result.svg, /fill="#ff0000"/);
  assert.match(result.svg, /id="chain_Z"/);
});

test('ball-and-stick uses larger atom spheres than sticks', () => {
  const model = buildModel(parsed);
  const stick = buildScene(model, { mode: 'cartoon', ligands: true, ligandStyle: 'stick', ligandRadius: 0.2 });
  const ballStick = buildScene(model, { mode: 'cartoon', ligands: true, ligandStyle: 'ball-stick', ligandRadius: 0.2 });
  assert.ok(ballStick.spheres.r[0] > stick.spheres.r[0]);
});

test('hidden ligands emit no geometry', () => {
  const model = buildModel(parsed);
  const key = ligandKey(model.residues[0]);
  const scene = buildScene(model, {
    mode: 'cartoon',
    ligands: true,
    ligandStyle: 'stick',
    hiddenLigands: [key],
  });
  assert.equal(scene.mesh, undefined);
  assert.equal(scene.spheres, undefined);
});

test('sphere mode preserves the original space-filling behavior', () => {
  const model = buildModel(parsed);
  const scene = buildScene(model, { mode: 'cartoon', ligands: true, ligandStyle: 'sphere' });
  assert.equal(scene.mesh, undefined);
  assert.equal(scene.spheres.r.length, 3);
});
