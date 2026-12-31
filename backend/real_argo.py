import matplotlib.pyplot as plt
from argopy import DataFetcher

box = [85, 90, 12, 16, 0, 1000, "2024-01", "2024-02"]

try:
    df = DataFetcher().region(box).load().data.to_dataframe()
    df = df.dropna(subset=["PRES", "TEMP"])
    keys = ["PLATFORM_NUMBER", "CYCLE_NUMBER"]
    # pick the profile that reaches deepest, then has most points
    best = df.groupby(keys)["PRES"].agg(["max", "count"]).sort_values(["max", "count"]).index[-1]
    p = df.set_index(keys).loc[best].sort_values("PRES")
except Exception as e:
    raise SystemExit(f"Could not get Argo data: {e}")

p[["PRES", "TEMP"]].to_csv("argo_profile.csv", index=False)
plt.plot(p.TEMP, p.PRES)
plt.gca().invert_yaxis()
plt.xlabel("Temperature (°C)")
plt.ylabel("Pressure (dbar)")
plt.title(f"Observed Argo profile, float {best[0]}, cycle {best[1]}")
plt.savefig("argo_profile.png", dpi=200)
plt.show()