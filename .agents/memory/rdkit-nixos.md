---
name: RDKit Gotchas in Replit NixOS
description: Known issues and workarounds for RDKit + scientific Python in Replit's NixOS environment
---

# RDKit Gotchas in Replit NixOS

**1. libexpat missing for rdMolDraw2D**
`rdkit.Chem.Draw.rdMolDraw2D` raises `ImportError: libexpat.so.1` in Replit NixOS.
Fix: wrap import in try/except and provide fallback SVG. Installing `expat` system dep doesn't fully resolve linking.

**2. Morgan FP deprecation**
`AllChem.GetMorganFingerprintAsBitVect` is deprecated — use `rdFingerprintGenerator.GetMorganGenerator(radius=2, fpSize=2048)`.

**3. SHAP numpy scalar conversion**
SHAP TreeExplainer returns numpy arrays, not scalars. Always use `float(np.asarray(val).flat[0])` not `float(val)`.

**4. Bioaccumulation endpoint shape**
The bioaccumulation toxicity sub-dict uses `logP`/`BCF`/`label` keys (no `score`). Use `.get("score", v.get("BCF", 0))` when iterating endpoints.

**5. Package installation**
`installLanguagePackages` (code_execution) may fail with version resolution errors.
Fallback: `python3 -m pip install <packages>` via bash — this works.

**6. Python 3.11 is available and working** via `installProgrammingLanguage({language: "python-3.11"})`.
