"""
SHAP-based explainability for QSAR predictions.

Uses TreeExplainer for the Random Forest model (exact Shapley values).
Maps feature contributions back to molecular atoms for visualization.

References:
  - SHAP: Lundberg & Lee, NeurIPS 2017. arXiv:1705.07874
  - Atom-level contributions: Rodríguez-Pérez & Bajorath, J. Med. Chem. 2020, 63, 8761
"""
import numpy as np
import shap
from rdkit import Chem
from rdkit.Chem import rdMolDescriptors, AllChem
from models.qsar import get_qsar_model, STRUCTURAL_ALERTS
from models.molecule import mol_to_svg_with_atom_colors
from typing import Optional


def explain_prediction(mol: Chem.Mol, smiles: str) -> dict:
    model = get_qsar_model()
    clf = model.tox_clf
    feature_names = model.get_feature_names()
    feature_vector = model.get_feature_vector(mol).reshape(1, -1)

    explainer = shap.TreeExplainer(clf)
    shap_values = explainer.shap_values(feature_vector)

    if isinstance(shap_values, list):
        shap_vals_class1 = shap_values[1][0]
    else:
        shap_vals_class1 = shap_values[0]

    base_value = float(explainer.expected_value[1] if isinstance(explainer.expected_value, (list, np.ndarray)) else explainer.expected_value)
    predicted_value = float(clf.predict_proba(feature_vector)[0][1])

    feature_contributions = []
    for i, (name, val) in enumerate(zip(feature_names, shap_vals_class1)):
        val_scalar = float(np.asarray(val).flat[0])
        feat_scalar = float(np.asarray(feature_vector[0][i]).flat[0])
        feature_contributions.append({
            "feature": name,
            "feature_value": round(feat_scalar, 4),
            "shap_value": round(val_scalar, 4),
            "direction": "increases_toxicity" if val_scalar > 0 else "decreases_toxicity",
        })

    feature_contributions.sort(key=lambda x: abs(x["shap_value"]), reverse=True)

    atom_contributions = _map_to_atoms(mol, shap_vals_class1, feature_names)

    atom_svg = mol_to_svg_with_atom_colors(mol, atom_contributions)

    waterfall_data = _build_waterfall(base_value, feature_contributions[:10], predicted_value)

    return {
        "base_value": round(base_value, 4),
        "predicted_value": round(predicted_value, 4),
        "shap_sum": round(float(np.sum(shap_vals_class1)), 4),
        "top_features": feature_contributions[:10],
        "atom_contributions": atom_contributions,
        "atom_svg": atom_svg,
        "waterfall": waterfall_data,
        "interpretation": _interpret_shap(feature_contributions[:5], predicted_value),
        "method": "SHAP TreeExplainer (exact Shapley values) — Lundberg & Lee, NeurIPS 2017",
        "model": "Random Forest classifier — Tox21 reference set",
    }


def _map_to_atoms(mol: Chem.Mol, shap_vals: np.ndarray, feature_names: list[str]) -> list[dict]:
    n_atoms = mol.GetNumAtoms()
    atom_scores = [0.0] * n_atoms

    logp_idx = feature_names.index("MolLogP") if "MolLogP" in feature_names else -1
    tpsa_idx = feature_names.index("TPSA_norm") if "TPSA_norm" in feature_names else -1

    for i, name in enumerate(feature_names):
        if name.startswith("alert_"):
            alert_key = name[6:]
            smarts_str = STRUCTURAL_ALERTS.get(alert_key)
            if smarts_str:
                patt = Chem.MolFromSmarts(smarts_str)
                if patt:
                    matches = mol.GetSubstructMatches(patt)
                    if matches:
                        affected_atoms = set()
                        for match in matches:
                            affected_atoms.update(match)
                        contribution = float(np.asarray(shap_vals[i]).flat[0]) / max(1, len(affected_atoms))
                        for atom_idx in affected_atoms:
                            if atom_idx < n_atoms:
                                atom_scores[atom_idx] += contribution

    for i, name in enumerate(feature_names):
        if name in ("MolLogP", "TPSA_norm", "HeavyAtoms_norm"):
            shap_val = float(np.asarray(shap_vals[i]).flat[0])
            aromatic_atoms = [a.GetIdx() for a in mol.GetAtoms() if a.GetIsAromatic()]
            polar_atoms = [a.GetIdx() for a in mol.GetAtoms() if a.GetAtomicNum() in (7, 8, 9, 15, 16, 17)]

            if name == "MolLogP" and aromatic_atoms:
                per_atom = shap_val / len(aromatic_atoms)
                for idx in aromatic_atoms:
                    atom_scores[idx] += per_atom * 0.5

            if name == "TPSA_norm" and polar_atoms:
                per_atom = shap_val / len(polar_atoms)
                for idx in polar_atoms:
                    atom_scores[idx] += per_atom * 0.5

    result = []
    for i in range(n_atoms):
        atom = mol.GetAtomWithIdx(i)
        score = float(np.asarray(atom_scores[i]).flat[0])
        result.append({
            "atom_idx": i,
            "element": atom.GetSymbol(),
            "contribution": round(score, 4),
            "direction": "toxic" if score > 0 else ("safe" if score < 0 else "neutral"),
        })

    return result


def _build_waterfall(base_value: float, top_features: list[dict], final_value: float) -> list[dict]:
    waterfall = []
    running = base_value
    waterfall.append({
        "label": "Base value",
        "value": round(base_value, 4),
        "cumulative": round(running, 4),
        "type": "base",
    })

    for feat in top_features:
        delta = feat["shap_value"]
        running += delta
        waterfall.append({
            "label": feat["feature"],
            "value": round(delta, 4),
            "cumulative": round(running, 4),
            "type": "positive" if delta > 0 else "negative",
            "feature_value": feat["feature_value"],
        })

    waterfall.append({
        "label": "Predicted toxicity",
        "value": round(final_value, 4),
        "cumulative": round(final_value, 4),
        "type": "final",
    })
    return waterfall


def _interpret_shap(top_features: list[dict], predicted_value: float) -> str:
    if not top_features:
        return "No significant driving features identified."

    top_pos = [f for f in top_features if f["shap_value"] > 0]
    top_neg = [f for f in top_features if f["shap_value"] < 0]

    parts = []
    if top_pos:
        names = ", ".join(f["feature"] for f in top_pos[:3])
        parts.append(f"Key toxicity drivers: {names}")
    if top_neg:
        names = ", ".join(f["feature"] for f in top_neg[:2])
        parts.append(f"Mitigating factors: {names}")

    confidence_str = "high confidence" if abs(predicted_value - 0.5) > 0.3 else "moderate confidence"
    parts.append(f"Prediction made with {confidence_str} (score={predicted_value:.2f}).")

    return " | ".join(parts)
