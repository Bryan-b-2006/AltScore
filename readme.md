# AltScore

A prototype credit-risk scoring web app for people with little or no formal credit history, such as gig workers, students and first-time borrowers. It combines self-declared financial data, a 30-question psychometric test and a RandomForest model into a score out of 10.

> **This is a demonstration project, not a lending tool.** The model is trained on synthetic data, documents are not verified against any authority, and several dashboard figures are placeholders. See [Limitations](#limitations).

## Features

- **Demo mode**: 10 sample applicant profiles with a component-by-component score breakdown.
- **Manual assessment**: a multi-section form, then a timed psychometric test with a penalty for rushed answers.
- **Step-by-step flow**: registration, simulated document upload, questionnaire and results.
- **Admin dashboard**: list, filter and export completed assessments.

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui, Wouter, TanStack Query, React Hook Form, Zod |
| Backend | Node.js, Express |
| ML | Python, scikit-learn (RandomForestRegressor), pandas, NumPy |
| Storage | In memory (data is lost when the server restarts) |

## Getting started

### Prerequisites

- Node.js 20.11 or newer
- Python 3.10 or newer (tested with 3.12)

### 1. Install

```bash
git clone https://github.com/Bryan-Binu-2006/Altscore.git
cd Altscore
npm install

python -m venv .venv
# Windows:        .venv\Scripts\activate
# macOS / Linux:  source .venv/bin/activate
pip install -r ml_module_v2/requirements.txt
```

### 2. Build the model

The dataset and trained model are not committed. Generate them once:

```bash
cd ml_module_v2
python dataset_generator.py   # writes data/credit_risk_v2.csv (50,000 rows)
python train_model.py         # writes models/model_v2.pkl (about 25 MB)
cd ..
```

On Windows, if either script fails with `UnicodeEncodeError`, run it as `python -X utf8 <script>`.

### 3. Run

Start the server from the same shell, with the virtual environment still active:

```bash
npm run dev
```

Open <http://localhost:5000>. The server starts the Python prediction script itself, so there is no second service to run.

| Route | Page |
| --- | --- |
| `/` | Demo mode |
| `/manual` | Manual assessment |
| `/full` | Landing page and step-by-step flow |
| `/admin` | Admin dashboard |

### Production build

```bash
npm run build
npm start
```

### Configuration

Both variables are optional and are read from the environment (no `.env` file is loaded).

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `5000` | Server port |
| `PYTHON_PATH` | `python` | Python interpreter used for predictions |

## Project structure

```
client/          React app (pages, components, scoring logic)
server/          Express API and static/Vite serving
shared/          Database schema and Zod types used by both sides
ml_module_v2/    Dataset generator, training, prediction and evaluation scripts
tests/           Smoke tests for the prediction service and API
```

## Scoring

The prediction service (`ml_module_v2/predict_service.py`) blends a weighted rule-based score (70%) with the RandomForest prediction (30%) and clamps the result to 0.5 – 9.8.

| Component | Weight |
| --- | --- |
| Financial behaviour | 25% |
| Psychometric | 20% |
| Employment and attendance | 15% |
| Risk factors | 15% |
| KYC (document format) | 10% |
| Lifestyle and subscriptions | 10% |
| Assets | 5% |

| Score | Category |
| --- | --- |
| 8.5 and above | Excellent |
| 6.5 – 8.4 | Safe |
| 4.5 – 6.4 | Monitor |
| Below 4.5 | High risk |

Demo mode and the step-by-step flow use their own scoring code (`client/src/lib/`), with different weights from the table above.

## API

`POST /api/ml-predict-v2`

```bash
curl -X POST http://localhost:5000/api/ml-predict-v2 \
  -H "Content-Type: application/json" \
  -d '{"age": 30, "monthlyIncome": 50000, "monthlyExpenses": 20000, "employmentType": "Salaried"}'
```

```json
{
  "credit_score": 7.5,
  "confidence": 0.43,
  "component_scores": { "basic_kyc": 0, "financial_behaviour": 90, "...": "..." },
  "model_version": "v2.0",
  "error": null
}
```

Other endpoints cover users, assessments and the admin views; see [`server/routes.ts`](server/routes.ts).

## Tests and model evaluation

```bash
python tests/test_v2_service.py                # prediction service, no server needed
pip install requests
python tests/test_v2_api.py                    # API, with the server running
```

```bash
pip install -r ml_module_v2/evaluation_requirements.txt
cd ml_module_v2
python model_evaluation_report.py
python roc_analysis.py
```

The model reaches a test R² of about 0.99. The training target is itself a hand-written formula over the input features, so this shows that the model reproduces that formula. It says nothing about how well it predicts real defaults.

## Limitations

- All training data and demo profiles are synthetic.
- Aadhaar and PAN inputs are checked for format only. Do not enter real identity numbers.
- Document upload is simulated.
- There is no authentication; the admin page and API are open. The server listens on `localhost` only.
- Some figures on the landing, results and admin pages are hard-coded placeholders.
- `npm run check` reports existing type errors. The build is unaffected.

## License

[MIT](LICENSE)
