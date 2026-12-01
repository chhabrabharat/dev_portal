import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Alert from '@mui/material/Alert';
import LinearProgress from '@mui/material/LinearProgress';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import ButtonBase from '@mui/material/ButtonBase';
import { errorMessage, fetchDashboard } from '../services/api';
import { COLORS } from '../styles/js/styleConstants';
import { count } from '../utils/format';

/**
 * The landing page after login: platform-wide numbers for a window of days, weeks or months.
 * Every figure comes from GET /platform/dashboard; nothing is computed here except labels and
 * the change against the previous window of the same length, which the server also returns.
 */

const METRIC_INFO = {
  accountsOnboarded: { label: 'Clinics onboarded', hint: 'New clinic accounts signed up', group: 'clinics' },
  activeClinics: { label: 'Active clinics', hint: 'Issued a prescription or added a patient in the period (not a sum of days)', group: 'clinics' },
  branchesAdded: { label: 'Branches added', group: 'clinics' },
  doctorsAdded: { label: 'Doctors added', group: 'clinics' },
  patientsAdded: { label: 'Patients added', group: 'clinics' },
  prescriptions: { label: 'Prescriptions', hint: 'Issued, drafts excluded', group: 'clinics' },
  bookings: { label: 'Appointments', hint: 'By appointment date, all booking sources', group: 'clinics' },
  whatsappSent: { label: 'WhatsApp sent', group: 'clinics' },
  enquiries: { label: 'Contact-us enquiries', group: 'clinics' },
  quotationsSent: { label: 'Quotations sent', hint: 'Not draft or cancelled, by quotation date', group: 'company', valueKey: 'quotationValuePaise' },
  invoicesRaised: { label: 'Invoices raised', hint: 'Not draft or cancelled, by invoice date', group: 'company', valueKey: 'invoicedPaise' },
  quotationValuePaise: { label: 'Quoted value', money: true, group: 'company' },
  invoicedPaise: { label: 'Invoiced value', money: true, group: 'company' },
  pipelineAdded: { label: 'Pipeline leads added', group: 'company' },
  demosDone: { label: 'Demos done', group: 'company' },
  wentLive: { label: 'Clinics gone live', hint: 'Pipeline leads that reached Live', group: 'company' },
};

const RUPEES = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const fmt = (key, v) => (METRIC_INFO[key]?.money ? RUPEES.format((v || 0) / 100) : count(v));

/** Local calendar date as YYYY-MM-DD (toISOString would give yesterday before 05:30 IST). */
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };

const PRESETS = {
  DAY: [{ key: '7', label: 'Last 7 days', days: 7 }, { key: '30', label: 'Last 30 days', days: 30 }, { key: '90', label: 'Last 90 days', days: 90 }],
  WEEK: [{ key: '8', label: 'Last 8 weeks', weeks: 8 }, { key: '12', label: 'Last 12 weeks', weeks: 12 }, { key: '26', label: 'Last 26 weeks', weeks: 26 }],
  MONTH: [{ key: '6', label: 'Last 6 months', months: 6 }, { key: '12', label: 'Last 12 months', months: 12 }],
};
const DEFAULT_PRESET = { DAY: '30', WEEK: '12', MONTH: '12' };

function presetRange(period, key) {
  const today = new Date();
  const p = PRESETS[period].find((x) => x.key === key);
  const from = new Date(today);
  if (p.days) from.setDate(today.getDate() - (p.days - 1));
  if (p.weeks) {
    const monday = new Date(today);
    monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
    from.setTime(monday.getTime());
    from.setDate(monday.getDate() - 7 * (p.weeks - 1));
  }
  if (p.months) { from.setDate(1); from.setMonth(today.getMonth() - (p.months - 1)); }
  return { from: ymd(from), to: ymd(today) };
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function bucketLabel(period, b) {
  const s = parse(b.start); const e = parse(b.end);
  if (period === 'MONTH') return `${MONTHS[s.getMonth()]} ${s.getFullYear()}`;
  if (period === 'WEEK') return `${s.getDate()} ${MONTHS[s.getMonth()]} – ${e.getDate()} ${MONTHS[e.getMonth()]}`;
  return `${s.getDate()} ${MONTHS[s.getMonth()]}`;
}

function Change({ now, before }) {
  if (before === undefined || before === null) return null;
  if (before === 0 && now === 0) return <span>no change</span>;
  if (before === 0) return <span>▲ new vs previous period</span>;
  const pct = Math.round(((now - before) / before) * 100);
  if (pct === 0) return <span>same as previous period</span>;
  return <span>{pct > 0 ? '▲' : '▼'} {Math.abs(pct)}% vs previous period</span>;
}

function Tile({ k, data, selected, onSelect }) {
  const info = METRIC_INFO[k];
  const now = data.totals[k];
  const valueKey = info.valueKey;
  return (
    <ButtonBase
      onClick={() => onSelect(k)}
      aria-pressed={selected}
      sx={{ display: 'block', textAlign: 'left', borderRadius: 1, height: '100%' }}
    >
      <Card
        sx={{
          height: '100%', p: 2, border: '2px solid', borderColor: selected ? COLORS.primary : 'transparent',
          transition: 'border-color .15s',
        }}
      >
        <Typography variant="overline" sx={{ color: COLORS.textMuted, letterSpacing: '0.06em', lineHeight: 1.4, display: 'block' }}>
          {info.label}
        </Typography>
        <Typography variant="h4" sx={{ fontWeight: 800, color: COLORS.textPrimary, mt: 0.5 }}>{fmt(k, now)}</Typography>
        {valueKey && (
          <Typography variant="body2" sx={{ color: COLORS.textPrimary, fontWeight: 600 }}>{fmt(valueKey, data.totals[valueKey])}</Typography>
        )}
        <Typography variant="caption" sx={{ color: COLORS.textMuted, display: 'block', mt: 0.5 }}>
          <Change now={now} before={data.previousTotals?.[k]} />
        </Typography>
      </Card>
    </ButtonBase>
  );
}

/** One series, so no legend: the title names it. Plain SVG, as the rest of the portal does. */
function BarChart({ data, metric }) {
  const [hover, setHover] = useState(null);
  const buckets = data.buckets;
  const values = buckets.map((b) => b.values[metric] || 0);
  const max = Math.max(1, ...values);
  const W = 800; const H = 220; const padL = 48; const padB = 26; const padT = 10;
  const plotW = W - padL - 8; const plotH = H - padB - padT;
  const slot = plotW / Math.max(buckets.length, 1);
  const bw = Math.max(Math.min(slot - 2, 40), 1);
  const y = (v) => padT + plotH - (v / max) * plotH;
  const ticks = [0, Math.round(max / 2), max].filter((v, i, a) => a.indexOf(v) === i);
  const labelEvery = Math.ceil(buckets.length / 8);
  const info = METRIC_INFO[metric];

  const bar = (i, v) => {
    const x = padL + i * slot + (slot - bw) / 2;
    const h = (v / max) * plotH;
    if (h <= 0) return null;
    const r = Math.min(4, bw / 2, h);
    const top = padT + plotH - h; const bottom = padT + plotH;
    return `M${x},${bottom} V${top + r} Q${x},${top} ${x + r},${top} H${x + bw - r} Q${x + bw},${top} ${x + bw},${top + r} V${bottom} Z`;
  };

  return (
    <Card sx={{ p: 2, position: 'relative' }}>
      <Typography sx={{ fontWeight: 700 }}>{info.label} per {data.period.toLowerCase()}</Typography>
      {info.hint && <Typography variant="caption" sx={{ color: COLORS.textMuted }}>{info.hint}</Typography>}
      <Box sx={{ position: 'relative', mt: 1 }} onMouseLeave={() => setHover(null)}>
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`${info.label} per ${data.period.toLowerCase()}`}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={padL} x2={W - 8} y1={y(t)} y2={y(t)} stroke="#e2e8f0" strokeWidth="1" />
              <text x={padL - 6} y={y(t) + 4} textAnchor="end" fontSize="11" fill={COLORS.textMuted}>
                {info.money ? RUPEES.format(t / 100) : count(t)}
              </text>
            </g>
          ))}
          {buckets.map((b, i) => (
            <g key={b.start}>
              {bar(i, values[i]) && (
                <path d={bar(i, values[i])} fill={COLORS.primary} opacity={hover === null || hover === i ? 1 : 0.45} />
              )}
              {/* Hit target: the whole column, taller and wider than the bar. */}
              <rect
                x={padL + i * slot} y={padT} width={slot} height={plotH} fill="transparent"
                onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} tabIndex={0}
                aria-label={`${bucketLabel(data.period, b)}: ${fmt(metric, values[i])}`}
              />
              {i % labelEvery === 0 && (
                <text x={padL + i * slot + slot / 2} y={H - 8} textAnchor="middle" fontSize="11" fill={COLORS.textMuted}>
                  {bucketLabel(data.period, b).split(' – ')[0]}
                </text>
              )}
            </g>
          ))}
        </svg>
        {hover !== null && buckets[hover] && (
          <Box
            sx={{
              position: 'absolute', top: 0, pointerEvents: 'none', bgcolor: '#0f172a', color: '#fff', px: 1.25, py: 0.75,
              borderRadius: 1, fontSize: 12, whiteSpace: 'nowrap',
              left: `${((padL + hover * slot + slot / 2) / W) * 100}%`, transform: 'translateX(-50%)',
            }}
          >
            <div>{bucketLabel(data.period, buckets[hover])}</div>
            <strong>{fmt(metric, values[hover])}</strong>
          </Box>
        )}
      </Box>
    </Card>
  );
}

export default function DashboardPage() {
  const [period, setPeriod] = useState('DAY');
  const [preset, setPreset] = useState(DEFAULT_PRESET.DAY);
  const [range, setRange] = useState(() => presetRange('DAY', DEFAULT_PRESET.DAY));
  const [metric, setMetric] = useState('prescriptions');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const rangeBad = range.from > range.to;

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      setData(await fetchDashboard({ period, from: range.from, to: range.to }));
    } catch (e) {
      setError(errorMessage(e, 'Could not load the dashboard'));
    } finally {
      setLoading(false);
    }
  }, [period, range]);

  useEffect(() => { if (!rangeBad) load(); }, [load, rangeBad]);

  const onPeriod = (_e, p) => {
    if (!p) return;
    setPeriod(p);
    setPreset(DEFAULT_PRESET[p]);
    setRange(presetRange(p, DEFAULT_PRESET[p]));
  };
  const onPreset = (e) => {
    const k = e.target.value;
    setPreset(k);
    if (k !== 'custom') setRange(presetRange(period, k));
  };
  const onDate = (key) => (e) => { setPreset('custom'); setRange((r) => ({ ...r, [key]: e.target.value })); };

  const groups = useMemo(() => {
    const tiles = (g) => Object.keys(METRIC_INFO).filter((k) => METRIC_INFO[k].group === g && !METRIC_INFO[k].money);
    return [{ key: 'clinics', title: 'Clinics on EaseMyOPD', keys: tiles('clinics') },
      { key: 'company', title: 'NRVN sales and billing', keys: tiles('company') }];
  }, []);

  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 800, color: COLORS.textPrimary }}>Dashboard</Typography>
      <Typography variant="body2" sx={{ color: COLORS.textMuted, mb: 2 }}>
        Every clinic on the platform · counts only, no patient data
        {data && ` · ${count(data.snapshot.totalClinics)} clinics (${count(data.snapshot.activeStatusClinics)} marked active), ${count(data.snapshot.totalPatients)} patients in all`}
      </Typography>

      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center', mb: 2 }}>
        <ToggleButtonGroup size="small" exclusive value={period} onChange={onPeriod} aria-label="Group by">
          <ToggleButton value="DAY">Day-wise</ToggleButton>
          <ToggleButton value="WEEK">Week-wise</ToggleButton>
          <ToggleButton value="MONTH">Month-wise</ToggleButton>
        </ToggleButtonGroup>
        <TextField select size="small" label="Range" value={preset} onChange={onPreset} sx={{ minWidth: 160 }}>
          {PRESETS[period].map((p) => <MenuItem key={p.key} value={p.key}>{p.label}</MenuItem>)}
          <MenuItem value="custom">Custom</MenuItem>
        </TextField>
        <TextField size="small" type="date" label="From" value={range.from} onChange={onDate('from')} InputLabelProps={{ shrink: true }} />
        <TextField size="small" type="date" label="To" value={range.to} onChange={onDate('to')} InputLabelProps={{ shrink: true }} />
      </Box>

      {rangeBad && <Alert severity="warning" sx={{ mb: 2 }}>"From" is after "To".</Alert>}
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {loading && <LinearProgress sx={{ mb: 2 }} />}

      {data && (
        <>
          {groups.map((g) => (
            <Box key={g.key} sx={{ mb: 2 }}>
              <Typography variant="subtitle2" sx={{ color: COLORS.textMuted, mb: 1 }}>{g.title}</Typography>
              <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))' }}>
                {g.keys.map((k) => <Tile key={k} k={k} data={data} selected={metric === k} onSelect={setMetric} />)}
              </Box>
            </Box>
          ))}
          <Typography variant="caption" sx={{ color: COLORS.textMuted, display: 'block', mb: 1 }}>
            Click a tile to chart it. Compared with {data.previousFrom} to {data.previousTo}.
          </Typography>

          <Box sx={{ mb: 2 }}><BarChart data={data} metric={metric} /></Box>

          <Card>
            <TableContainer sx={{ overflowX: 'auto' }}>
              <Table size="small" sx={{ minWidth: 1100 }}>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ position: 'sticky', left: 0, bgcolor: '#fff' }}>{data.period === 'DAY' ? 'Day' : data.period === 'WEEK' ? 'Week' : 'Month'}</TableCell>
                    {data.metrics.map((k) => <TableCell key={k} align="right">{METRIC_INFO[k]?.label || k}</TableCell>)}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {[...data.buckets].reverse().map((b) => (
                    <TableRow key={b.start} hover>
                      <TableCell sx={{ position: 'sticky', left: 0, bgcolor: '#fff', whiteSpace: 'nowrap' }}>{bucketLabel(data.period, b)}</TableCell>
                      {data.metrics.map((k) => <TableCell key={k} align="right">{fmt(k, b.values[k])}</TableCell>)}
                    </TableRow>
                  ))}
                  <TableRow sx={{ '& td': { fontWeight: 700 } }}>
                    <TableCell sx={{ position: 'sticky', left: 0, bgcolor: '#fff' }}>Total</TableCell>
                    {data.metrics.map((k) => <TableCell key={k} align="right">{fmt(k, data.totals[k])}</TableCell>)}
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </>
      )}
    </Box>
  );
}
