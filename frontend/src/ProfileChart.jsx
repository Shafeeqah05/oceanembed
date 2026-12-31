
const X = (t) => 40 + ((t - 5) / 27) * 300;
const Y = (d) => 8 + (d / 1000) * 170;

export default function ProfileChart({ data }) {
  if (!data) return <p>Loading profile...</p>;

  const { depths, temps, reference, uncertainty: u } = data;

  const points = (arr) =>
    arr.map((t, i) => `${X(t)},${Y(depths[i])}`);

  const band = [
    ...points(temps.map((t) => t + u)),
    ...points(temps.map((t) => t - u)).reverse()
  ];

  return (
    <svg
      className="analysis-chart-svg"
      viewBox="0 0 356 210"
      role="img"
      aria-label="Ocean temperature against depth with uncertainty range"
    >

      {/* Grid */}
      {[0, 200, 400, 600, 800, 1000].map((d) => (
        <g key={d}>
          <path
            d={`M40 ${Y(d)}H340`}
            stroke="#245477"
            strokeWidth=".7"
            strokeDasharray="3 3"
          />
          <text
            x="34"
            y={Y(d) + 2}
            textAnchor="end"
            fill="#d8e9f8"
            fontSize="9"
          >
            {d}
          </text>
        </g>
      ))}

      {[5, 10, 15, 20, 25, 30].map((t) => (
        <g key={t}>
          <path
            d={`M${X(t)} 8V178`}
            stroke="#245477"
            strokeWidth=".7"
            strokeDasharray="3 3"
          />
          <text
            x={X(t)}
            y="190"
            textAnchor="middle"
            fill="#d8e9f8"
            fontSize="9"
          >
            {t}
          </text>
        </g>
      ))}

      {/* Uncertainty range */}
      <polygon
        points={band.join(" ")}
        fill="#168bd0"
        opacity=".32"
      />

      {/* Reference profile */}
      <polyline
        points={points(reference).join(" ")}
        fill="none"
        stroke="#f3a44c"
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />

      {/* Prediction line */}
      <polyline
        points={points(temps).join(" ")}
        fill="none"
        stroke="#08c9f5"
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {/* Prediction points */}
      {points(temps).map((point, i) => {
        const [cx, cy] = point.split(",");

        return (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r="2.5"
            fill="#08c9f5"
          />
        );
      })}

      {/* Axes */}
      <path
        d="M40 8V178H340"
        fill="none"
        stroke="#a9d6f3"
        strokeWidth="1.2"
      />

      {/* Axis titles */}
      <text
        x="190"
        y="205"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="10"
        fontWeight="600"
      >
        Temperature (°C)
      </text>

      <text
        transform="translate(10 93) rotate(-90)"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="10"
        fontWeight="600"
      >
        Depth (m)
      </text>

    </svg>
  );
}
