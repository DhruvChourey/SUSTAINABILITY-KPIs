import React, { useEffect, useState } from "react";
import KpiCard from "./KpiCard";
import NetZeroProgress from "./NetZeroProgress";
import CarbonSection from "./CarbonSection";
import FinancialSection from "./FinancialSection";
import BehavioralSection from "./BehavioralSection";
import "./Dashboard.css";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const Dashboard = () => {
  const [kpis, setKpis] = useState([]);
  const [netZero, setNetZero] = useState(null);
  const [carbon, setCarbon] = useState(null);
  const [financial, setFinancial] = useState(null);
  const [behavioral, setBehavioral] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([
      fetch(`${API_URL}/api/energy-kpis`).then((r) => {
        if (!r.ok) throw new Error(`KPI HTTP ${r.status}`);
        return r.json();
      }),
      fetch(`${API_URL}/api/net-zero-progress`).then((r) => {
        if (!r.ok) throw new Error(`Net-Zero HTTP ${r.status}`);
        return r.json();
      }),
      fetch(`${API_URL}/api/carbon-kpis`).then((r) => {
        if (!r.ok) throw new Error(`Carbon HTTP ${r.status}`);
        return r.json();
      }),
      fetch(`${API_URL}/api/financial-kpis`).then((r) => {
        if (!r.ok) throw new Error(`Financial HTTP ${r.status}`);
        return r.json();
      }),
      fetch(`${API_URL}/api/behavioral-kpis`).then((r) => {
        if (!r.ok) throw new Error(`Behavioral HTTP ${r.status}`);
        return r.json();
      }),
    ])
      .then(([kpiData, nzData, carbonData, finData, behData]) => {
        setKpis(kpiData.kpis);
        setNetZero(nzData.net_zero);
        setCarbon(carbonData.carbon);
        setFinancial(finData.financial);
        setBehavioral(behData.behavioral);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  return (
    <section className="dashboard">
      <header className="dashboard-header">
        <div className="header-text">
          <h1 className="dashboard-title">Energy KPIs</h1>
          <p className="dashboard-subtitle">
            Smart Campus Net-Zero Portal &mdash; Real-time energy performance
            metrics
          </p>
        </div>
        <div className="header-badge" data-tip="KPIs are dynamically optimized using AI forecasting and demand management.">
          <span className="badge-pulse" />
          ⚡ AI Optimized Mode Active
        </div>
      </header>

      {loading && <p className="status-msg">Loading KPI data…</p>}
      {error && <p className="status-msg error">Error: {error}</p>}

      <div className="kpi-grid">
        {kpis.map((kpi) => (
          <KpiCard key={kpi.id} {...kpi} />
        ))}
      </div>

      {/* ── Net-Zero Progress Section ─── */}
      {netZero && <NetZeroProgress data={netZero} />}

      {/* ── Carbon KPIs Section ─── */}
      {carbon && <CarbonSection data={carbon} />}

      {/* ── Financial KPIs Section ─── */}
      {financial && <FinancialSection data={financial} />}

      {/* ── Behavioral & Engagement KPIs Section ─── */}
      {behavioral && <BehavioralSection data={behavioral} />}
    </section>
  );
};

export default Dashboard;
