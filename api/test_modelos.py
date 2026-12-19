"""Teste de regressão da qualidade do modelo exportado.

Execute na pasta api: pytest -v test_modelos.py
"""
from pathlib import Path

import joblib
import pandas as pd
from sklearn.metrics import accuracy_score, recall_score

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "MachineLearning" / "pipelines" / "mushroom_classifier_pipeline.joblib"
TEST_DATA_PATH = BASE_DIR / "MachineLearning" / "data" / "mushroom_test_holdout.csv"
TARGET_COLUMN = "class"


def test_modelo_atende_requisitos_de_desempenho():
    """Confere acurácia e recall da classe p no holdout que ficou fora do treino."""
    modelo = joblib.load(MODEL_PATH)
    dataset_teste = pd.read_csv(TEST_DATA_PATH)
    X_test = dataset_teste.drop(columns=[TARGET_COLUMN])
    y_test = dataset_teste[TARGET_COLUMN]
    previsoes = modelo.predict(X_test)

    acuracia = accuracy_score(y_test, previsoes)
    recall_venenoso = recall_score(y_test, previsoes, pos_label="p")

    # Limites definidos com base no holdout observado no notebook.
    assert acuracia >= 0.99, f"Acurácia abaixo de 0.99: {acuracia:.4f}"
    assert recall_venenoso >= 0.99, f"Recall da classe p abaixo de 0.99: {recall_venenoso:.4f}"
