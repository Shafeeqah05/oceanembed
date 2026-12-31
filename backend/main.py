"""SYNTHETIC DEMO backend: models are trained on simulated profiles at startup."""
from datetime import date

import numpy as np
from fastapi import FastAPI

from model import DEPTHS, features, surface_and_truth, train

app = FastAPI(title="OceanEmbed")
mean_model, low_model, high_model, SCORES = train()


@app.get("/api/profile")
def profile(lat: float = 14.5, lon: float = 86.2, day: date = date(2026, 12, 15)):
    la, lo, month = np.array([lat]), np.array([lon]), np.array([day.month])
    sst, ssh, truth = surface_and_truth(la, lo, month, np.zeros(1))
    X = features(la, lo, month, sst, ssh)
    temps = mean_model.predict(X)
    half_width = (high_model.predict(X) - low_model.predict(X)) / 2
    return {
        "mode": "synthetic",
        "depths": DEPTHS.tolist(),
        "temps": temps.round(2).tolist(),
        "reference": truth[0].round(2).tolist(),
        "uncertainty": round(float(np.abs(half_width).mean()), 2),
        "rmse": SCORES,
    }