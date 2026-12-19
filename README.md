# MVP — Classificação de cogumelos

Aplicação acadêmica simples: uma página web envia as 20 características do Secondary Mushroom para uma API Flask. A API carrega o pipeline Scikit-Learn exportado pelo notebook e devolve a classe prevista. Não há banco de dados.

> **Uso demonstrativo:** o UCI Secondary Mushroom contém exemplos simulados. Não use a previsão para identificar cogumelos reais ou decidir se são seguros para consumo.

## Estrutura

- `front/`: formulário e JavaScript do navegador.
- `api/app.py`: servidor Flask e rota `POST /api/predict`.
- `api/test_modelos.py`: teste Pytest da acurácia e do recall da classe `p` no holdout reservado.
- `api/MachineLearning/pipelines/`: local do arquivo exportado pelo notebook.
- `api/MachineLearning/data/`: local do CSV do holdout exportado pelo notebook.

## Preparar os arquivos do modelo

1. Execute no Colab o notebook atualizado até o fim. A célula de exportação salvará `mushroom_classifier_pipeline.joblib` e `mushroom_test_holdout.csv`.
2. Baixe os dois arquivos do Colab.
3. Coloque o `.joblib` em `api/MachineLearning/pipelines/` e o `.csv` em `api/MachineLearning/data/`.
4. Instale as dependências e inicie o servidor:

   ```bash
   cd api
   python -m venv .venv
   source .venv/bin/activate  # macOS/Linux
   pip install -r requirements.txt
   python app.py
   ```

5. Abra `http://127.0.0.1:5000` no navegador. O endpoint `GET /api/health` informa se o arquivo do modelo está no local esperado.
6. Execute o teste de desempenho na pasta `api`:

   ```bash
   pytest -v test_modelos.py
   ```

Os limites do teste são acurácia ≥ 0,99 e recall da classe `p` ≥ 0,99. Eles devem ser revistos se o modelo ou os dados de teste forem substituídos. O teste exige o pipeline e o CSV de holdout que vieram da mesma execução do notebook.

## Entrada da API

`POST /api/predict` recebe um objeto JSON com os nomes exatos das 20 colunas de entrada do dataset. A página já monta esse objeto para o usuário.
