import { useEffect, useMemo, useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { fetchBloodGlucoseTrends } from '../api/bloodGlucose';
import { useAuth } from '../context/AuthContext';
import { formatChartDate, getDefaultTrendRange } from '../utils/bloodGlucoseFormat';
import '../styles/BloodGlucoseTrends.css';

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) {
    return null;
  }

  const point = payload[0].payload;

  return (
    <div className="bg-trends-tooltip">
      <p className="bg-trends-tooltip__date">{point.displayDate}</p>
      <p className="bg-trends-tooltip__value">{point.bloodGlucoseValue} mg/dL</p>
      {point.bloodGlucoseEvent && (
        <p className="bg-trends-tooltip__event">{point.bloodGlucoseEvent}</p>
      )}
      {point.time && <p className="bg-trends-tooltip__time">{point.time}</p>}
    </div>
  );
};

function BloodGlucoseTrends() {
  const { token } = useAuth();
  const defaultRange = getDefaultTrendRange();
  const [fromDate, setFromDate] = useState(defaultRange.from);
  const [toDate, setToDate] = useState(defaultRange.to);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return undefined;
    }

    let cancelled = false;

    const loadTrends = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await fetchBloodGlucoseTrends(token, fromDate, toDate);
        if (!cancelled) {
          setEntries(response.data.entries || []);
        }
      } catch (loadError) {
        if (!cancelled) {
          setEntries([]);
          setError(loadError.message || 'Unable to load blood glucose trends.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadTrends();

    return () => {
      cancelled = true;
    };
  }, [token, fromDate, toDate]);

  const chartData = useMemo(
    () =>
      entries.map((entry) => ({
        id: entry.id,
        displayDate: formatChartDate(entry.date),
        chartDate: entry.date,
        bloodGlucoseValue: entry.bloodGlucoseValue,
        bloodGlucoseEvent: entry.bloodGlucoseEvent,
        time: entry.time,
      })),
    [entries]
  );

  return (
    <section className="bg-trends-card">
      <div className="bg-trends-card__header">
        <div>
          <p className="bg-trends-card__kicker">Trends</p>
          <h2>Blood Glucose Chart</h2>
          <p className="bg-trends-card__subtitle">
            View your blood glucose readings over a selected date range.
          </p>
        </div>
      </div>

      <div className="bg-trends-filters">
        <label className="bg-trends-filter">
          <span>From date</span>
          <input
            type="date"
            value={fromDate}
            max={toDate}
            onChange={(event) => setFromDate(event.target.value)}
          />
        </label>

        <label className="bg-trends-filter">
          <span>To date</span>
          <input
            type="date"
            value={toDate}
            min={fromDate}
            onChange={(event) => setToDate(event.target.value)}
          />
        </label>
      </div>

      {error && (
        <div className="bg-alert bg-alert--error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-trends-empty">Loading chart data...</div>
      ) : chartData.length === 0 ? (
        <div className="bg-trends-empty">
          No blood glucose readings found for the selected date range.
        </div>
      ) : (
        <div className="bg-trends-chart-wrap">
          <ResponsiveContainer width="100%" height={360}>
            <LineChart data={chartData} margin={{ top: 16, right: 24, left: 8, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#dbe4ee" />
              <XAxis
                dataKey="displayDate"
                tick={{ fill: '#475569', fontSize: 12 }}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fill: '#475569', fontSize: 12 }}
                label={{
                  value: 'mg/dL',
                  angle: -90,
                  position: 'insideLeft',
                  fill: '#64748b',
                }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="bloodGlucoseValue"
                stroke="#089bab"
                strokeWidth={3}
                dot={{ r: 5, fill: '#089bab', stroke: '#fff', strokeWidth: 2 }}
                activeDot={{ r: 7 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}

export default BloodGlucoseTrends;
