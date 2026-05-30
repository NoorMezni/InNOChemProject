---
name: EcoChem Sentinel Architecture
description: Core architectural decisions for the EcoChem Sentinel green chemistry system
---

# EcoChem Sentinel Architecture

Python FastAPI scientific engine at port 8000. Express server at port 8080 (proxied as /api by global proxy). Express `/api/chem/*` forwards to Python port 8000.

**Why:** Python has the scientific ecosystem (RDKit, SHAP, scikit-learn). Node handles the API gateway layer.

**Service layout:**
- `services/python-engine/` — Python FastAPI service (not a pnpm artifact)
- Workflow: `cd services/python-engine && python3 main.py`
- Python packages installed system-wide via `python3 -m pip install`

**Decision thresholds:** APPROVE ≥70, REDESIGN 40–69, STOP <40

**GreenScore weights:** toxicity 35%, synthesis quality 25%, regulatory 20%, biodegradability 20%

**All 5 hackathon capabilities covered:** Préventif (Step 1), Optimisation (Step 2), Analytique (Step 3), Adaptatif (Step 5)
