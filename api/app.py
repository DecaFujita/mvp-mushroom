"""Flask API for the academic Secondary Mushroom classifier."""
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from flask import Flask, jsonify, request, send_from_directory

BASE_DIR = Path(__file__).resolve().parent
FRONT_DIR = BASE_DIR.parent / "front"
MODEL_PATH = BASE_DIR / "MachineLearning" / "pipelines" / "mushroom_classifier_pipeline.joblib"

NUMERIC_COLUMNS = {"cap-diameter", "stem-height", "stem-width"}
FEATURE_COLUMNS = [
    "cap-diameter", "cap-shape", "cap-surface", "cap-color",
    "does-bruise-or-bleed", "gill-attachment", "gill-spacing", "gill-color",
    "stem-height", "stem-width", "stem-root", "stem-surface", "stem-color",
    "veil-type", "veil-color", "has-ring", "ring-type", "spore-print-color",
    "habitat", "season",
]

app = Flask(__name__, static_folder=None)
_model = None


def load_model():
    """Load the exported sklearn pipeline once, on the first prediction."""
    global _model
    if _model is None:
        if not MODEL_PATH.exists():
            raise FileNotFoundError(
                f"Modelo não encontrado em {MODEL_PATH}. Exporte-o pelo notebook "
                "e copie o arquivo para api/MachineLearning/pipelines/."
            )
        _model = joblib.load(MODEL_PATH)
    return _model


@app.get("/")
def home():
    return send_from_directory(FRONT_DIR, "index.html")


@app.get("/static/<path:filename>")
def static_files(filename):
    return send_from_directory(FRONT_DIR, filename)


@app.get("/api/health")
def health():
    return jsonify({"status": "ok", "model_file_found": MODEL_PATH.exists()})


@app.post("/api/predict")
def predict():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Envie os dados como um objeto JSON."}), 400

    missing = [column for column in FEATURE_COLUMNS if column not in data]
    if missing:
        return jsonify({"error": f"Campos obrigatórios ausentes: {', '.join(missing)}"}), 400

    row = {}
    try:
        for column in FEATURE_COLUMNS:
            value = data[column]
            if value == "__missing__":
                row[column] = np.nan
            elif value is None or str(value).strip() == "":
                raise ValueError(f"Preencha o campo {column}.")
            else:
                row[column] = float(value) if column in NUMERIC_COLUMNS else str(value).strip()
    except (TypeError, ValueError) as error:
        return jsonify({"error": str(error)}), 400

    try:
        prediction = str(load_model().predict(pd.DataFrame([row], columns=FEATURE_COLUMNS))[0])
    except FileNotFoundError as error:
        return jsonify({"error": str(error)}), 503

    labels = {"e": "Comestível (classe e)", "p": "Venenoso ou comestibilidade desconhecida (classe p)"}
    return jsonify({"class": prediction, "label": labels.get(prediction, prediction)})


if __name__ == "__main__":
    app.run(debug=True)
