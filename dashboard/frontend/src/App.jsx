
import { useEffect, useState } from 'react';
import './App.css';

import {
  Cloud, LayoutDashboard, DollarSign, Users, Activity,
  BarChart3, Settings, Bell, CalendarDays, Database, RefreshCw
} from 'lucide-react';

import {
  ResponsiveContainer,
  LineChart, Line,
  BarChart, Bar,
  XAxis, YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';

const API = 'http://127.0.0.1:8000';

const money = (value) =>
  '$' + Number(value || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

function App() {
  const [kpis, setKpis] = useState(null);
  const [cloudCosts, setCloudCosts] = useState([]);
  const [unitEconomics, setUnitEconomics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadDashboard() {
    try {
      setLoading(true);
      setError('');

      const [kpiResponse, cloudResponse, unitResponse] =
        await Promise.all([
          fetch(`${API}/api/kpis`),
          fetch(`${API}/api/cloud-costs`),
          fetch(`${API}/api/unit-economics`)
        ]);

      if (!kpiResponse.ok || !cloudResponse.ok || !unitResponse.ok) {
        throw new Error('One or more API requests failed.');
      }

      const [kpiData, cloudData, unitData] = await Promise.all([
        kpiResponse.json(),
        cloudResponse.json(),
        unitResponse.json()
      ]);

      setKpis(kpiData);
      setCloudCosts(cloudData);
      setUnitEconomics(unitData);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const businessUnitData = Object.values(
    unitEconomics.reduce((acc, item) => {
      if (!acc[item.business_unit]) {
        acc[item.business_unit] = {
          business_unit: item.business_unit,
          allocated_cloud_cost: 0
        };
      }

      acc[item.business_unit].allocated_cloud_cost +=
        item.allocated_cloud_cost;

      return acc;
    }, {})
  );

  const tierData = Object.values(
    unitEconomics.reduce((acc, item) => {
      if (!acc[item.user_tier]) {
        acc[item.user_tier] = {
          user_tier: item.user_tier,
          active_user_days: 0,
          api_calls: 0
        };
      }

      acc[item.user_tier].active_user_days +=
        item.tier_active_user_days;

      acc[item.user_tier].api_calls += item.api_calls;

      return acc;
    }, {})
  );

  const costPerUserData = Object.values(
    unitEconomics.reduce((acc, item) => {
      if (!acc[item.business_unit]) {
        acc[item.business_unit] = {
          business_unit: item.business_unit,
          cost_per_user: item.average_cost_per_active_user
        };
      }
      return acc;
    }, {})
  );

  const kpiCards = [
    {
      title: 'Total Cloud Cost',
      value: kpis ? money(kpis.total_cloud_cost) : '--',
      subtitle: 'AWS + Azure + GCP',
      icon: DollarSign
    },
    {
      title: 'Tier Active User Days',
      value: kpis
        ? Number(kpis.tier_active_user_days).toLocaleString()
        : '--',
      subtitle: 'Accumulated across 2023',
      icon: Users
    },
    {
      title: 'Cost per Active User',
      value: kpis
        ? '$' + Number(
            kpis.average_cost_per_tier_active_user
          ).toFixed(6)
        : '--',
      subtitle: 'Average allocated unit cost',
      icon: Activity
    },
    {
      title: 'Total API Calls',
      value: kpis
        ? Number(kpis.total_api_calls).toLocaleString()
        : '--',
      subtitle: 'Across all user tiers',
      icon: BarChart3
    }
  ];

  function ChartCard({ title, description, children }) {
    return (
      <div className="chart-card">
        <div className="chart-heading">
          <div>
            <h3>{title}</h3>
            <p>{description}</p>
          </div>
          <BarChart3 size={20} />
        </div>
        <div style={{ width: '100%', height: 280 }}>
          {children}
        </div>
      </div>
    );
  }

  return (
    <div className="app-layout">

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Cloud size={25} />
          </div>
          <div>
            <h2>FinOpsFlow</h2>
            <span>Cloud Intelligence</span>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>
        <div className="nav-item active">
          <LayoutDashboard size={19} /> Overview
        </div>
        <div className="nav-item">
          <DollarSign size={19} /> Cloud Costs
        </div>
        <div className="nav-item">
          <Activity size={19} /> Unit Economics
        </div>
        <div className="nav-item">
          <Users size={19} /> User Analytics
        </div>

        <div className="nav-label settings-label">PREFERENCES</div>
        <div className="nav-item">
          <Settings size={19} /> Settings
        </div>

        <div className="sidebar-bottom">
          <div className="status-dot"></div>
          <div>
            <strong>FinOpsFlow</strong>
            <span>Dashboard workspace</span>
          </div>
        </div>
      </aside>

      <main className="main-content">

        <header className="topbar">
          <div className="breadcrumb">
            Workspace / <strong>Overview</strong>
          </div>
          <div className="top-actions">
            <span className="environment">DEVELOPMENT</span>
            <Bell size={19} />
            <div className="avatar">FF</div>
          </div>
        </header>

        <section className="page-content">

          <div className="page-title-row">
            <div>
              <div className="eyebrow">CLOUD COST INTELLIGENCE</div>
              <h1>Dashboard Overview</h1>
              <p>
                Monitor cloud spending, user activity and unit economics.
              </p>
            </div>

            <button
              className="refresh-button"
              onClick={loadDashboard}
              disabled={loading}
            >
              <RefreshCw size={16} />
              {loading ? 'Loading...' : 'Refresh'}
            </button>
          </div>

          <div className="connection-banner">
            <div className="connection-icon">
              <Database size={20} />
            </div>
            <div>
              <strong>
                {error
                  ? 'Backend connection error'
                  : loading
                    ? 'Connecting to backend...'
                    : 'Backend connected successfully'}
              </strong>
              <p>
                {error ||
                  'Live metrics loaded from DuckDB through FastAPI and dbt models.'}
              </p>
            </div>
            <span className="pending-tag">
              {error ? 'ERROR' : loading ? 'LOADING' : 'CONNECTED'}
            </span>
          </div>

          <div className="section-heading">
            <div>
              <h2>Key Performance Indicators</h2>
              <p>Cloud spending and user activity summary</p>
            </div>
            <div className="date-label">
              <CalendarDays size={16} /> 2023 reporting period
            </div>
          </div>

          <div className="kpi-grid">
            {kpiCards.map((item) => {
              const Icon = item.icon;

              return (
                <div className="kpi-card" key={item.title}>
                  <div className="kpi-top">
                    <span>{item.title}</span>
                    <div className="kpi-icon">
                      <Icon size={19} />
                    </div>
                  </div>
                  <div className="kpi-value">{item.value}</div>
                  <div className="kpi-subtitle">{item.subtitle}</div>
                </div>
              );
            })}
          </div>

          <div className="section-heading charts-title">
            <div>
              <h2>Cloud Cost Analysis</h2>
              <p>Compare provider spending and business unit costs</p>
            </div>
          </div>

          {error ? (
            <div className="chart-card">
              Unable to load dashboard charts. Check whether FastAPI is running.
            </div>
          ) : (
            <div className="charts-grid">

              <ChartCard
                title="Cloud Provider Cost"
                description="Daily AWS vs Azure vs GCP spending"
              >
                <ResponsiveContainer>
                  <LineChart data={cloudCosts}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="date"
                      tickFormatter={(value) => value.slice(5)}
                      interval={59}
                    />
                    <YAxis />
                    <Tooltip formatter={(value) => money(value)} />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="aws"
                      stroke="#F59E0B"
                      dot={false}
                      name="AWS"
                    />
                    <Line
                      type="monotone"
                      dataKey="azure"
                      stroke="#2563EB"
                      dot={false}
                      name="Azure"
                    />
                    <Line
                      type="monotone"
                      dataKey="gcp"
                      stroke="#10B981"
                      dot={false}
                      name="GCP"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard
                title="Business Unit Cost"
                description="Allocated cloud cost by business unit"
              >
                <ResponsiveContainer>
                  <BarChart data={businessUnitData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="business_unit" />
                    <YAxis />
                    <Tooltip
                      formatter={(value) => money(value)}
                    />
                    <Bar
                      dataKey="allocated_cloud_cost"
                      fill="#6366F1"
                      name="Allocated Cost"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard
                title="Unit Economics"
                description="Average cost per active user by business unit"
              >
                <ResponsiveContainer>
                  <BarChart data={costPerUserData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="business_unit" />
                    <YAxis />
                    <Tooltip
                      formatter={(value) => '$' + Number(value).toFixed(6)}
                    />
                    <Bar
                      dataKey="cost_per_user"
                      fill="#0EA5E9"
                      name="Cost per Active User"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard
                title="User Activity"
                description="Tier-level active user days across 2023"
              >
                <ResponsiveContainer>
                  <BarChart data={tierData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="user_tier" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar
                      dataKey="active_user_days"
                      fill="#8B5CF6"
                      name="Active User Days"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>

            </div>
          )}

          <footer>
            <span>
              FinOpsFlow · Cloud Cost Intelligence & Unit Economics Engine
            </span>
            <span>Week 3 · Dashboard Integration</span>
          </footer>

        </section>
      </main>
    </div>
  );
}

export default App;
