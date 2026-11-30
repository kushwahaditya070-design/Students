import unittest
from app import app

class PredictionApiTests(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()

    def test_health(self):
        response = self.client.get("/health")
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.get_json()["model_loaded"])

    def test_analytics_counts(self):
        data = self.client.get("/api/analytics").get_json()
        self.assertEqual(data["total_records"], 100)
        self.assertEqual(data["pass_count"], 60)
        self.assertEqual(data["fail_count"], 40)
        self.assertEqual(data["model_features"], 4)

    def test_prediction_returns_real_model_output(self):
        response = self.client.post("/api/predict", json={
            "attendance_pct": 75, "homework_pct": 75,
            "midterm_score": 70, "study_hours_per_week": 8
        })
        self.assertEqual(response.status_code, 200)
        data = response.get_json()
        self.assertIn(data["prediction"], [0, 1])
        self.assertIn(data["label"], ["Pass", "Fail"])
        self.assertEqual(list(data["inputs"]), [
            "attendance_pct", "homework_pct", "midterm_score", "study_hours_per_week"
        ])

    def test_missing_field_is_rejected(self):
        response = self.client.post("/api/predict", json={"attendance_pct": 80})
        self.assertEqual(response.status_code, 400)

    def test_out_of_range_value_is_rejected(self):
        response = self.client.post("/api/predict", json={
            "attendance_pct": 150, "homework_pct": 75,
            "midterm_score": 70, "study_hours_per_week": 8
        })
        self.assertEqual(response.status_code, 400)

if __name__ == "__main__":
    unittest.main()
