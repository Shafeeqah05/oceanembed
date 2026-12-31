"""Trains on SYNTHETIC profiles. Swap make_profiles() for collocated Argo data later."""
import lightgbm as lgb
import numpy as np
from sklearn.neighbors import KNeighborsRegressor

DEPTHS = np.array([0, 30, 50, 100, 150, 200, 300, 400, 500, 600, 700, 800, 900, 1000])
BASE = np.array([29.4, 29.2, 28.9, 25.2, 19.5, 15.3, 12.3, 10.6, 9.6, 8.7, 8.1, 7.6, 7.2, 7.0])


def surface_and_truth(lat, lon, month, eddy):
    """lat, lon, month, eddy are arrays of length n. Returns SST, SSH, temps (n x depths)."""
    offset = (14.5 - lat) * 0.12 + (lon - 86.2) * 0.04 + np.sin((month - 12) * np.pi / 6) * 0.9
    temps = (BASE
             + offset[:, None] * np.exp(-DEPTHS / 200)
             + 2.5 * eddy[:, None] * np.exp(-((DEPTHS - 130) / 110) ** 2))
    ssh = 0.10 * eddy + 0.02 * offset
    return temps[:, 0], ssh, temps


def season(month):
    angle = 2 * np.pi * month / 12
    return np.sin(angle), np.cos(angle)


def make_profiles(n, seed):
    rng = np.random.default_rng(seed)
    lat = rng.uniform(8, 21, n)
    lon = rng.uniform(80, 95, n)
    month = rng.integers(1, 13, n)
    eddy = rng.normal(0, 1, n)
    sst, ssh, temps = surface_and_truth(lat, lon, month, eddy)
    sst = sst + rng.normal(0, 0.15, n)
    ssh = ssh + rng.normal(0, 0.02, n)
    temps = temps + rng.normal(0, 0.25, temps.shape)
    return lat, lon, month, sst, ssh, temps


def features(lat, lon, month, sst, ssh):
    """One row per (profile, depth)."""
    s, c = season(month)
    x = np.column_stack([lat, lon, s, c, sst, ssh])
    return np.column_stack([np.repeat(x, len(DEPTHS), axis=0), np.tile(DEPTHS, len(lat))])


def rmse(pred, truth):
    return round(float(np.sqrt(np.mean((pred - truth) ** 2))), 2)


def train():
    lat, lon, month, sst, ssh, temps = make_profiles(3000, seed=1)
    t_lat, t_lon, t_month, t_sst, t_ssh, t_temps = make_profiles(600, seed=2)

    X = features(lat, lon, month, sst, ssh)
    y = temps.ravel()
    params = dict(n_estimators=300, learning_rate=0.05, num_leaves=31, verbose=-1)
    mean = lgb.LGBMRegressor(**params).fit(X, y)
    low = lgb.LGBMRegressor(objective="quantile", alpha=0.025, **params).fit(X, y)
    high = lgb.LGBMRegressor(objective="quantile", alpha=0.975, **params).fit(X, y)

    # Baseline 1: average training profile for that month
    clim = np.array([temps[month == m].mean(axis=0) for m in range(1, 13)])
    # Baseline 2: nearest neighbours in location and season (no surface data)
    where = lambda a, o, m: np.column_stack([a, o, *[3 * v for v in season(m)]])
    knn = KNeighborsRegressor(n_neighbors=15).fit(where(lat, lon, month), temps)

    X_test = features(t_lat, t_lon, t_month, t_sst, t_ssh)
    scores = {
        "Climatology": rmse(clim[t_month - 1], t_temps),
        "kNN": rmse(knn.predict(where(t_lat, t_lon, t_month)), t_temps),
        "OceanEmbed": rmse(mean.predict(X_test).reshape(t_temps.shape), t_temps),
    }
    return mean, low, high, scores