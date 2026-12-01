# PDB2Vector with ligand sticks

This checkout extends BioIcons PDB2Vector with:

- sphere, stick, and ball-and-stick ligand representations;
- independent visibility and color controls for every non-water ligand residue;
- native SVG export of ligand sticks;
- the existing RCSB "Biological assembly 1" option for oligomers such as the 3UG9 channelrhodopsin dimer.

Run locally:

```bash
cd /Users/kevyan/src/pdb2vector-ligand-sticks/static/pdb2vector
npm run serve
```

Then open:

```text
http://localhost:8000/pdb2vector/
```

For the 3UG9 dimer, enter `3UG9`, select **Biological assembly 1**, load the structure, and enable **Show ligands**.

Run the core tests:

```bash
cd /Users/kevyan/src/pdb2vector-ligand-sticks/static/pdb2vector
npm test
```
