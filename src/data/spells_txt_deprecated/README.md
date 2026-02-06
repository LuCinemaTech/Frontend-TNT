# Deprecated: spells.txt (frontend copy)

This file previously held a local copy of SRD spell descriptions used by the frontend.

Reason for deprecation
- The canonical source for spell card content is the SRD file at `DnD-SRD/5.2.1.txt`.
- A generated TypeScript export (`src/data/spells_srd.ts`) is used by the frontend as the single source of truth.

If you need the original frontend copy, it was removed from `src/components/character-forge/class-selection/spells.txt` to avoid duplication.
To restore it, retrieve it from version control or regenerate spell data from `DnD-SRD/5.2.1.txt` using `Backend-Tables-Tops/generate_spells_ts.py`.
