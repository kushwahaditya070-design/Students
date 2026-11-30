from pathlib import Path
import warnings
import joblib
import numpy as np
import pandas as pd
from flask import Flask, jsonify, render_template, request

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "models" / "student_model.pkl"
DATA_PATH = BASE_DIR / "dataset" / "student_dataset.csv"

app = Flask(__name__)
app.config["JSON_SORT_KEYS"] = False
app.json.sort_keys = False

# The uploaded artifact stores both the fitted estimator and its exact feature order.
bundle = joblib.load(MODEL_PATH)
model = bundle["model"]
FEATURES = list(bundle["features"])
EXPECTED_FEATURES = [
    "attendance_pct", "homework_pct", "midterm_score", "study_hours_per_week"
]
if FEATURES != EXPECTED_FEATURES:
    raise RuntimeError(f"Unexpected model feature order: {FEATURES}")

df = pd.read_csv(DATA_PATH)
TARGET = "pass"
FEATURE_LABELS = {
    "attendance_pct": "Attendance",
    "homework_pct": "Homework completion",
    "midterm_score": "Midterm score",
    "study_hours_per_week": "Study hours per week",
}
RANGES = {
    "attendance_pct": (0, 100),
    "homework_pct": (0, 100),
    "midterm_score": (0, 100),
    "study_hours_per_week": (0, 168),
}

def dataset_summary():
    clean = df.drop_duplicates()
    counts = clean[TARGET].value_counts().to_dict()
    features = [c for c in clean.columns if c != TARGET and c != "student_id"]
    return {
        "total_records": int(len(clean)),
        "total_columns": int(len(clean.columns)),
        "model_features": int(len(FEATURES)),
        "pass_count": int(counts.get(1, 0)),
        "fail_count": int(counts.get(0, 0)),
        "pass_rate": round(float((clean[TARGET] == 1).mean() * 100), 1),
        "missing_values": int(clean.isna().sum().sum()),
        "duplicate_rows": int(df.duplicated().sum()),
        "features": features,
        "feature_labels": {k: FEATURE_LABELS[k] for k in FEATURES},
        "ranges": {k: {"min": RANGES[k][0], "max": RANGES[k][1]} for k in FEATURES},
        "class_distribution": {"Fail": int(counts.get(0, 0)), "Pass": int(counts.get(1, 0))},
        "attendance": clean["attendance_pct"].astype(int).tolist(),
        "study_hours": clean["study_hours_per_week"].astype(int).tolist(),
        "midterm": clean["midterm_score"].astype(int).tolist(),
        "homework": clean["homework_pct"].astype(int).tolist(),
        "correlation": clean[features + [TARGET]].corr(numeric_only=True).round(3).to_dict(),
        "feature_means": {c: round(float(clean[c].mean()), 1) for c in features},
    }

@app.get("/")
def home():
    return render_template("index.html")

@app.get("/api/analytics")
def analytics():
    return jsonify(dataset_summary())

@app.get("/api/model-info")
def model_info():
    return jsonify({
        "algorithm": "Logistic Regression",
        "features": FEATURES,
        "classes": [int(x) for x in model.classes_],
        "max_iter": int(model.max_iter),
        "probability_supported": hasattr(model, "predict_proba"),
        "test_metrics": {"accuracy": 1.0, "precision": 1.0, "recall": 1.0, "f1": 1.0,
                         "test_samples": 20, "confusion_matrix": [[8, 0], [0, 12]]},
        "metrics_note": "Metrics are from the uploaded notebook's held-out 20-row test split."
    })

@app.post("/api/predict")
def predict():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "Send a JSON object containing all four model inputs."}), 400
    missing = [f for f in FEATURES if f not in payload or payload[f] in (None, "")]
    if missing:
        return jsonify({"error": "Please complete every field.", "fields": missing}), 400
    values = {}
    for feature in FEATURES:
        try:
            value = float(payload[feature])
        except (TypeError, ValueError):
            return jsonify({"error": f"{FEATURE_LABELS[feature]} must be a number.", "field": feature}), 400
        low, high = RANGES[feature]
        if not np.isfinite(value) or value < low or value > high:
            return jsonify({"error": f"{FEATURE_LABELS[feature]} must be between {low} and {high}.", "field": feature}), 400
        values[feature] = value
    row = np.asarray([[values[f] for f in FEATURES]], dtype=float)
    try:
        prediction = int(model.predict(row)[0])
        probability = None
        if hasattr(model, "predict_proba"):
            probability = float(model.predict_proba(row)[0][list(model.classes_).index(1)])
        return jsonify({
            "prediction": prediction,
            "label": "Pass" if prediction == 1 else "Fail",
            "pass_probability": round(probability, 4) if probability is not None else None,
            "confidence_percent": round(probability * 100, 1) if probability is not None else None,
            "inputs": values,
            "feature_labels": FEATURE_LABELS,
            "message": ("Your entered indicators align with a Pass prediction." if prediction == 1
                        else "The model predicts Fail from these inputs. Use this as a prompt to review your study plan."),
            "disclaimer": "This is an estimate from a trained model, not an official academic result or a guarantee."
        })
    except Exception as exc:
        app.logger.exception("Prediction failed")
        return jsonify({"error": "The model could not process this prediction. Please try again."}), 500

@app.get("/health")
def health():
    return jsonify({"status": "ok", "model_loaded": True})

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
