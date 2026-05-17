import { useEffect, useMemo, useState } from "react";
import { getPublicDashboardData } from "../services/dashboardService";
import SectionCard from "../components/common/SectionCard";
import StatusBadge from "../components/common/StatusBadge";
import StatCard from "../components/common/StatCard";
import TrendChart from "../components/dashboard/TrendChart";
import CreekMap from "../components/dashboard/CreekMap";

function PublicDashboardPage() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const data = await getPublicDashboardData();
        setDashboardData(data);
      } catch (error) {
        console.error(error);
        setError("Could not load dashboard data.");
      } finally {
        setLoading(false);
      }
    }

    fetchDashboard();

    const interval = setInterval(() => {
      fetchDashboard();
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const summary = dashboardData?.summary || {};
  const monitoringSites = dashboardData?.monitoringSites || [];
  const recentAlerts = dashboardData?.recentAlerts || [];
  const historicalTrends = dashboardData?.historicalTrends || [];
  const latestReadings = dashboardData?.latestReadings || [];

  const displayedSummary = useMemo(() => {
    return {
      ph: summary.ph ?? "N/A",
      turbidity: summary.turbidity ?? "N/A",
      dissolvedOxygen: summary.dissolvedOxygen ?? "N/A",
      temperature: summary.temperature ?? "N/A",
      eColi: summary.eColi ?? "N/A",
    };
  }, [summary]);

  const tableHeaderStyle = {
    padding: "12px",
    borderBottom: "2px solid #ddd",
    textAlign: "left",
  };

  const tableCellStyle = {
    padding: "12px",
    borderBottom: "1px solid #eee",
  };

  function getRowStatusColor(reading) {
    const turbidity = Number(reading.turbidity);
    const oxygen = Number(reading.dissolvedOxygen);
    const eColi = Number(reading.eColi);
    const ph = Number(reading.pH);

    if (
      turbidity > 8 ||
      oxygen < 5 ||
      eColi > 300 ||
      ph < 6.5 ||
      ph > 8.5
    ) {
      return "#ffebee";
    }

    if (turbidity > 5 || oxygen < 7 || eColi > 150) {
      return "#fff8e1";
    }

    return "#e8f5e9";
  }

  if (loading) {
    return (
      <section className="page">
        <div className="container">
          <h1>Public Dashboard</h1>
          <p>Loading dashboard data...</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="page">
        <div className="container">
          <h1>Public Dashboard</h1>
          <p>{error}</p>
        </div>
      </section>
    );
  }

  if (!dashboardData) {
    return (
      <section className="page">
        <div className="container">
          <h1>Public Dashboard</h1>
          <p>No dashboard data available.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="page">
      <div className="container">
        <div className="page-heading">
          <h1>Public Dashboard</h1>
          <p>
            Live environmental status, current readings, recent alerts, and
            historical trends for monitored creek sites.
          </p>
        </div>

        <div className="dashboard-grid">
          <SectionCard title="Creek Health Status">
            <StatusBadge status={dashboardData.creekHealthStatus || "Unknown"} />
          </SectionCard>

          <div className="top-stats-grid">
            <StatCard label="pH" value={displayedSummary.ph} />
            <StatCard
              label="Turbidity"
              value={displayedSummary.turbidity}
              unit="NTU"
            />
            <StatCard
              label="Dissolved Oxygen"
              value={displayedSummary.dissolvedOxygen}
              unit="mg/L"
            />
            <StatCard
              label="Temperature"
              value={displayedSummary.temperature}
              unit="°C"
            />
            <StatCard
              label="E. coli"
              value={displayedSummary.eColi}
              unit="CFU/100mL"
            />
          </div>

          <SectionCard title="Monitoring Sites">
            {monitoringSites.length > 0 ? (
              <ul className="data-list">
                {monitoringSites.map((site) => (
                  <li key={site.id}>
                    <strong>{site.name}</strong> —{" "}
                    <StatusBadge status={site.status} />
                  </li>
                ))}
              </ul>
            ) : (
              <p>No monitoring sites available.</p>
            )}
          </SectionCard>

          <SectionCard title="Recent Alerts">
            {recentAlerts.length > 0 ? (
              <ul className="data-list">
                {recentAlerts.map((alert) => (
                  <li key={alert.id}>
                    <strong>{alert.title}</strong>
                    <br />
                    <span>{alert.location}</span>
                    <br />
                    <small>{alert.time}</small>
                    <br />
                    <StatusBadge status={alert.severity} />
                  </li>
                ))}
              </ul>
            ) : (
              <p>No recent alerts.</p>
            )}
          </SectionCard>

          <SectionCard title="System Summary">
            <ul className="data-list">
              <li>Total Monitoring Sites: {monitoringSites.length}</li>
              <li>Recent Alerts: {recentAlerts.length}</li>
              <li>
                Health Status: {dashboardData.creekHealthStatus || "Unknown"}
              </li>
            </ul>
          </SectionCard>
        </div>

        <div className="map-section">
          <SectionCard title="Monitoring Map">
            <CreekMap sites={monitoringSites} />
          </SectionCard>
        </div>

        <SectionCard title="Live Sensor Telemetry">
          {latestReadings.length > 0 ? (
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                }}
              >
                <thead>
                  <tr
                    style={{
                      background: "#f4f4f4",
                    }}
                  >
                    <th style={tableHeaderStyle}>Site</th>
                    <th style={tableHeaderStyle}>pH</th>
                    <th style={tableHeaderStyle}>Turbidity</th>
                    <th style={tableHeaderStyle}>Oxygen</th>
                    <th style={tableHeaderStyle}>Temp</th>
                    <th style={tableHeaderStyle}>E. coli</th>
                    <th style={tableHeaderStyle}>Time</th>
                    <th style={tableHeaderStyle}>Sensor</th>
                  </tr>
                </thead>

                <tbody>
                  {latestReadings.map((reading, index) => (
                    <tr
                      key={index}
                      style={{
                        backgroundColor: getRowStatusColor(reading),
                        transition: "0.3s ease",
                      }}
                    >
                      <td style={tableCellStyle}>{reading.siteName}</td>
                      <td style={tableCellStyle}>{reading.pH}</td>
                      <td style={tableCellStyle}>{reading.turbidity} NTU</td>
                      <td style={tableCellStyle}>
                        {reading.dissolvedOxygen} mg/L
                      </td>
                      <td style={tableCellStyle}>{reading.temperature} °C</td>
                      <td style={tableCellStyle}>{reading.eColi}</td>
                      <td style={tableCellStyle}>{reading.time}</td>
                      <td
                        style={{
                          ...tableCellStyle,
                          fontWeight: "bold",
                          color:
                            reading.sensorStatus === "OFFLINE"
                              ? "#c62828"
                              : "#2e7d32",
                        }}
                      >
                        {reading.sensorStatus === "OFFLINE"
                          ? "OFFLINE"
                          : "ONLINE"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p>No telemetry available.</p>
          )}
        </SectionCard>

        <div className="chart-section">
          <SectionCard title="Historical Telemetry Trends">
            {historicalTrends.length > 0 ? (
              <TrendChart data={historicalTrends} />
            ) : (
              <p>No historical trend data available.</p>
            )}
          </SectionCard>
        </div>
      </div>
    </section>
  );
}

export default PublicDashboardPage;