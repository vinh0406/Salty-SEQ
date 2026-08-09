import unittest
from pathlib import Path
from unittest.mock import patch
from tempfile import TemporaryDirectory
import numpy as np

from backend import inference
from backend.main import PredictRequest, api_predict


class PredictionContractTests(unittest.TestCase):
    def test_label_thresholds_match_public_risk_thresholds(self):
        self.assertEqual(inference.get_label_and_confidence(0.50), ("DANGER", "MEDIUM"))
        self.assertEqual(inference.get_label_and_confidence(0.30), ("WARNING", "MEDIUM"))
        self.assertEqual(inference.get_label_and_confidence(0.2999)[0], "SAFE")

    def test_predict_response_keeps_frontend_contract(self):
        request = PredictRequest(
            station_id="BT_BinhDai",
            date="2020-03-15",
            features={
                "salinity_psu": 8.0,
                "salinity_7d_avg": 7.5,
                "ndvi": 0.35,
                "ndvi_tendency": -0.02,
                "distance_to_estuary_km": 8.3,
            },
        )

        with (
            patch("backend.main.predict", return_value={"probability": 0.50, "mock": False}),
            patch("backend.main.match_patterns", return_value=[]),
            patch("backend.main.build_spm_sequence_string", return_value=""),
            patch("backend.main.save_prediction") as save_prediction,
        ):
            response = api_predict(request)

        self.assertEqual(response["label"], "DANGER")
        self.assertEqual(response["threshold"], 0.30)
        self.assertEqual(response["risk_thresholds"], {"warning": 0.30, "danger": 0.50})
        self.assertIn("feature_top10", response)
        self.assertIn("explanation", response)
        self.assertIn("confidence_detail", response)
        self.assertIn("summary", response["confidence_detail"])
        self.assertIn("recommendations", response)
        save_prediction.assert_called_once()

    def test_xgboost_is_default_inference_path(self):
        class FakeModel:
            def predict_proba(self, _x):
                return np.array([[0.8, 0.2]])

        with (
            patch("backend.inference.load_artifacts", return_value=(FakeModel(), None, ["ndvi"])),
            patch("backend.inference.predict_gru", side_effect=AssertionError("GRU should not run by default")),
        ):
            response = inference.predict({"ndvi": 0.5})

        self.assertEqual(response, {"probability": 0.2, "mock": False})

    def test_scaler_fallback_can_be_fit_from_train_csv(self):
        with TemporaryDirectory() as tmp:
            data_dir = Path(tmp)
            (data_dir / "merged_final.csv").write_text(
                "date,ndvi,salinity_psu\n"
                "2020-01-01,0.4,2.0\n"
                "2021-01-01,0.6,4.0\n"
                "2023-01-01,9.9,9.9\n",
                encoding="utf-8",
            )

            inference._fit_scaler_from_csv.cache_clear()
            with patch.object(inference, "DATA_DIR", data_dir):
                scaler = inference._fit_scaler_from_csv(("ndvi", "salinity_psu"))
            inference._fit_scaler_from_csv.cache_clear()

        self.assertIsNotNone(scaler)
        self.assertEqual(getattr(scaler, "n_features_in_", None), 2)
        self.assertAlmostEqual(float(scaler.mean_[0]), 0.5)
        self.assertAlmostEqual(float(scaler.mean_[1]), 3.0)


class FrontendSyncTests(unittest.TestCase):
    def test_frontend_uses_inclusive_threshold_boundaries(self):
        files = [
            Path("frontend/js/ui/prediction.js"),
            Path("frontend/js/ui/map-panel.js"),
            Path("frontend/js/ui/pages.js"),
            Path("frontend/js/ui/recommendations-page.js"),
        ]
        for path in files:
            text = path.read_text(encoding="utf-8")
            self.assertNotIn("> 0.50", text, path.as_posix())
            self.assertNotIn(">0.50", text, path.as_posix())
            self.assertNotIn("> 0.30", text, path.as_posix())
            self.assertNotIn(">0.30", text, path.as_posix())

    def test_report_exports_include_backend_contract_sections(self):
        text = Path("frontend/js/ui/prediction.js").read_text(encoding="utf-8")
        self.assertIn("confidence_detail", text)
        self.assertIn("spm_pattern", text)
        self.assertIn("spm_sequence", text)
        self.assertIn("input_feature", text)
        self.assertIn("46 thông số đầu vào", text)

    def test_recommendations_sync_all_session_predictions(self):
        app_text = Path("frontend/js/app.js").read_text(encoding="utf-8")
        rec_text = Path("frontend/js/ui/recommendations-page.js").read_text(encoding="utf-8")
        self.assertIn("currentPredictions={sessionPredictions}", app_text)
        self.assertIn("currentPredictions = {}", rec_text)
        self.assertIn("currentPredictions[station.station_id]", rec_text)
        self.assertIn("_has_prediction", rec_text)
        self.assertIn("prediction.probability", rec_text)
        self.assertIn("_display_stress_rate", rec_text)
        self.assertIn("_stress_metric_label", rec_text)
        self.assertIn("Stress dự báo", rec_text)


if __name__ == "__main__":
    unittest.main()
