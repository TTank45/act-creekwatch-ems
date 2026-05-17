import { useMemo, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

function getParameterStatus(parameter, value) {
  const numericValue = Number(value);

  if (parameter === "ph") {
    if (numericValue < 6.5 || numericValue > 8.5) {
      return { label: "Critical", color: "#dc3545" };
    }

    if (numericValue < 6.8 || numericValue > 8.2) {
      return { label: "Warning", color: "#fd7e14" };
    }

    return { label: "Normal", color: "#198754" };
  }

  if (parameter === "turbidity") {
    if (numericValue > 8) {
      return { label: "Critical", color: "#dc3545" };
    }

    if (numericValue > 5) {
      return { label: "Warning", color: "#fd7e14" };
    }

    return { label: "Normal", color: "#198754" };
  }

  if (parameter === "oxygen") {
    if (numericValue < 6) {
      return { label: "Critical", color: "#dc3545" };
    }

    if (numericValue < 7) {
      return { label: "Warning", color: "#fd7e14" };
    }

    return { label: "Normal", color: "#198754" };
  }

  return { label: "Unknown", color: "#6c757d" };
}

function getEntryTimestamp(entry) {
  return entry.timestamp || entry.date || "";
}

function getEntryDate(entry) {
  return String(getEntryTimestamp(entry)).split(" ")[0];
}

function getEntryTime(entry) {
  const parts = String(getEntryTimestamp(entry)).split(" ");
  return parts.slice(1).join(" ") || getEntryTimestamp(entry);
}

function TrendChart({ data = [] }) {
  const [selectedSite, setSelectedSite] = useState("All Sites");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedParameter, setSelectedParameter] = useState("all");

  const availableSites = useMemo(() => {
    return [
      "All Sites",
      ...new Set(data.map((entry) => entry.siteName).filter(Boolean)),
    ];
  }, [data]);

  const availableDates = useMemo(() => {
    return [
      ...new Set(data.map((entry) => getEntryDate(entry)).filter(Boolean)),
    ].sort();
  }, [data]);

  const filteredData = useMemo(() => {
    let filtered = data;

    if (selectedSite !== "All Sites") {
      filtered = filtered.filter((entry) => entry.siteName === selectedSite);
    }

    if (selectedDate) {
      filtered = filtered.filter((entry) => getEntryDate(entry) === selectedDate);
    }

    return filtered;
  }, [data, selectedSite, selectedDate]);

  const latestReading =
    filteredData.length > 0 ? filteredData[filteredData.length - 1] : null;

  const phStatus = latestReading
    ? getParameterStatus("ph", latestReading.ph)
    : null;

  const turbidityStatus = latestReading
    ? getParameterStatus("turbidity", latestReading.turbidity)
    : null;

  const oxygenStatus = latestReading
    ? getParameterStatus("oxygen", latestReading.oxygen)
    : null;

  return (
    <div className="chart-wrapper">
      <div
        style={{
          marginBottom: "1rem",
          padding: "12px",
          background: "#eef6ff",
          borderLeft: "5px solid #1565c0",
          borderRadius: "8px",
        }}
      >
        <strong>Historical Telemetry Explorer</strong>

        <p
          style={{
            marginTop: "8px",
            color: "#555",
          }}
        >
          Filter stored telemetry history by creek, date, and water-quality
          parameter.
        </p>
      </div>

      {latestReading && (
        <div
          style={{
            marginBottom: "1.5rem",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "1rem",
          }}
        >
          <div
            style={{
              padding: "1rem",
              borderRadius: "8px",
              backgroundColor: "#f8f9fa",
              borderLeft: `5px solid ${phStatus.color}`,
            }}
          >
            <h4 style={{ marginBottom: "0.5rem" }}>Latest pH</h4>

            <p style={{ margin: "0 0 0.4rem 0" }}>
              <strong>Value:</strong> {latestReading.ph}
            </p>

            <p
              style={{
                margin: 0,
                color: phStatus.color,
                fontWeight: "600",
              }}
            >
              {phStatus.label}
            </p>
          </div>

          <div
            style={{
              padding: "1rem",
              borderRadius: "8px",
              backgroundColor: "#f8f9fa",
              borderLeft: `5px solid ${turbidityStatus.color}`,
            }}
          >
            <h4 style={{ marginBottom: "0.5rem" }}>Latest Turbidity</h4>

            <p style={{ margin: "0 0 0.4rem 0" }}>
              <strong>Value:</strong> {latestReading.turbidity} NTU
            </p>

            <p
              style={{
                margin: 0,
                color: turbidityStatus.color,
                fontWeight: "600",
              }}
            >
              {turbidityStatus.label}
            </p>
          </div>

          <div
            style={{
              padding: "1rem",
              borderRadius: "8px",
              backgroundColor: "#f8f9fa",
              borderLeft: `5px solid ${oxygenStatus.color}`,
            }}
          >
            <h4 style={{ marginBottom: "0.5rem" }}>
              Latest Dissolved Oxygen
            </h4>

            <p style={{ margin: "0 0 0.4rem 0" }}>
              <strong>Value:</strong> {latestReading.oxygen} mg/L
            </p>

            <p
              style={{
                margin: 0,
                color: oxygenStatus.color,
                fontWeight: "600",
              }}
            >
              {oxygenStatus.label}
            </p>
          </div>
        </div>
      )}

      <div
        style={{
          display: "flex",
          gap: "1rem",
          flexWrap: "wrap",
          marginBottom: "1rem",
          alignItems: "center",
        }}
      >
        <div>
          <label>
            <strong>Creek:</strong>
          </label>
          <br />
          <select
            value={selectedSite}
            onChange={(e) => setSelectedSite(e.target.value)}
            style={{
              marginTop: "0.3rem",
              padding: "0.45rem",
            }}
          >
            {availableSites.map((site) => (
              <option key={site} value={site}>
                {site}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label>
            <strong>Date:</strong>
          </label>
          <br />
          <select
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            style={{
              marginTop: "0.3rem",
              padding: "0.45rem",
            }}
          >
            <option value="">All Dates</option>

            {availableDates.map((date) => (
              <option key={date} value={date}>
                {date}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label>
            <strong>Parameter:</strong>
          </label>
          <br />
          <select
            value={selectedParameter}
            onChange={(e) => setSelectedParameter(e.target.value)}
            style={{
              marginTop: "0.3rem",
              padding: "0.45rem",
            }}
          >
            <option value="all">All Parameters</option>
            <option value="ph">pH</option>
            <option value="turbidity">Turbidity</option>
            <option value="oxygen">Dissolved Oxygen</option>
          </select>
        </div>
      </div>

      {filteredData.length > 0 ? (
       <div
  style={{
    width: "100%",
    overflowX: "auto",
    paddingBottom: "10px",
  }}
>
  <div
    style={{
minWidth: `${Math.max(filteredData.length * 45, 1400)}px`,      height: "350px",
    }}
  >
    <ResponsiveContainer width="100%" height="100%">
      <LineChart
        data={filteredData}
        margin={{
          top: 10,
          right: 30,
          left: 10,
          bottom: 10,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" />

        <XAxis
          dataKey="timestamp"
          tickFormatter={(value) => {
            const date = new Date(value);

            return date.toLocaleTimeString("en-AU", {
              hour: "numeric",
              minute: "2-digit",
            });
          }}
interval="preserveStartEnd"
minTickGap={50}          
angle={-20}
          textAnchor="end"
          height={60}
        />

        <YAxis
          label={{
            value: "Sensor Values",
            angle: -90,
            position: "insideLeft",
          }}
        />

        <Tooltip
  labelFormatter={(label) => {
    return new Date(label).toLocaleString("en-AU", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }}
  formatter={(value, name) => {
    if (name === "pH Level") {
      return [value, "pH Level"];
    }

    if (name === "Turbidity (NTU)") {
      return [`${value} NTU`, "Turbidity"];
    }

    if (name === "Dissolved Oxygen (mg/L)") {
      return [`${value} mg/L`, "Dissolved Oxygen"];
    }

    return [value, name];
  }}
/>

        <Legend verticalAlign="top" height={40} />

        {(selectedParameter === "all" ||
          selectedParameter === "oxygen") && (
          <Line
            type="monotone"
            dataKey="oxygen"
            name="Dissolved Oxygen (mg/L)"
            stroke="#e74c3c"
            strokeWidth={3}
            dot={false}
            activeDot={{ r: 6 }}
          />
        )}

        {(selectedParameter === "all" ||
          selectedParameter === "ph") && (
          <Line
            type="monotone"
            dataKey="ph"
            name="pH Level"
            stroke="#2ecc71"
            strokeWidth={3}
            dot={false}
            activeDot={{ r: 6 }}
          />
        )}

        {(selectedParameter === "all" ||
          selectedParameter === "turbidity") && (
          <Line
            type="monotone"
            dataKey="turbidity"
            name="Turbidity (NTU)"
            stroke="#3498db"
            strokeWidth={3}
            dot={false}
            activeDot={{ r: 6 }}
          />
        )}
      </LineChart>
    </ResponsiveContainer>
  </div>
</div>
      ) : (
        <p>No telemetry history available for the selected filters.</p>
      )}

      <div
        style={{
          marginTop: "1.5rem",
          padding: "1rem",
          backgroundColor: "#f8f9fa",
          borderRadius: "8px",
        }}
      >
        <h4 style={{ marginBottom: "0.5rem" }}>Parameter Guide</h4>

        <ul
          style={{
            margin: 0,
            paddingLeft: "1.2rem",
            lineHeight: "1.6",
          }}
        >
          <li>
            <strong>pH:</strong> Acidity level. Normal range: 6.5–8.5.
          </li>

          <li>
            <strong>Turbidity:</strong> Water clarity. Clean water: 0–5 NTU.
          </li>

          <li>
            <strong>Dissolved Oxygen:</strong> Healthy range: 6–10 mg/L.
          </li>
        </ul>
      </div>
    </div>
  );
}

export default TrendChart;