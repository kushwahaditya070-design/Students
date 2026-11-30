# All.in — Student Pass / Fail Prediction

An editorial student-life website with a Flask API powered by the exact trained model supplied with this project.

## What's included
- `models/student_model.pkl` — supplied fitted Logistic Regression bundle (not retrained).
- `dataset/student_dataset.csv` — supplied CSV.
- `app.py` — Flask routes for the UI, analytics and prediction.
- `templates/index.html` — responsive single-page experience.
- `static/css/style.css` — neon-yellow editorial visual system.
- `static/js/` — prediction workflow, Chart.js visualizations and GSAP motion.
- `tests/test_api.py` — API smoke tests.

## Model contract (verified from the uploaded artifact)
Input order:
1. `attendance_pct` (0–100)
2. `homework_pct` (0–100)
3. `midterm_score` (0–100)
4. `study_hours_per_week` (0–168)

Target classes: `0 = Fail`, `1 = Pass`. The model bundle contains a fitted `LogisticRegression` estimator and the feature list. The API follows that saved order and uses `predict_proba` when available.

## Dataset snapshot
- 100 rows, 6 columns
- Model features: 4 (the `student_id` column is an identifier, not a model input)
- 60 Pass, 40 Fail
- 0 missing values and 0 duplicate rows in the supplied CSV

The notebook reports a stratified 80/20 split and the Logistic Regression test metrics as accuracy 1.00, precision 1.00, recall 1.00 and F1 1.00 (20 test records; confusion matrix `[[8, 0], [0, 12]]`). These are the uploaded notebook's reported results, not a promise of future performance. The sample is small, so interpret the scores cautiously.

## Run locally
Python 3.10–3.12 is recommended. The model was serialized with scikit-learn 1.6.1; use the pinned version below to reduce pickle compatibility risk.

### Windows PowerShell
```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
python app.py
```

Open `http://127.0.0.1:5000`.

### macOS / Linux
```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
python app.py
```

## API
- `GET /health`
- `GET /api/analytics`
- `GET /api/model-info`
- `POST /api/predict`

Example request:
```json
{
  "attendance_pct": 75,
  "homework_pct": 75,
  "midterm_score": 70,
  "study_hours_per_week": 8
}
```

## Photography and CDN assets
Student/campus photographs are loaded from Unsplash image CDN URLs in `templates/index.html`. Google Fonts, Chart.js and GSAP are loaded from their public CDNs. Internet access is required for those remote assets; the core Flask prediction endpoint and local CSS/JS files are served by the app.

## Important
This project is an educational demonstration. A model prediction is not an official result, a diagnosis of ability, or a guarantee. Avoid using this small dataset/model for consequential academic decisions.
