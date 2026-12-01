import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Tooltip from '@mui/material/Tooltip';
import { usePlatformAuth } from '../context/PlatformAuthContext';
import { COLORS, LAYOUT, SHADOWS } from '../styles/js/styleConstants';

const NAV = [
  // The landing page after login: platform-wide numbers by day, week or month.
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/clinics', label: 'Clinics' },
  // Status, plan, features and entitlements per clinic (the lifecycle side of the same clinics).
  { to: '/accounts', label: 'Accounts' },
  { to: '/usage', label: 'Usage' },
  // Next to Usage rather than beside Leads: both answer "is this clinic getting anything out of
  // us", one from inside the app and one from the public page.
  { to: '/traffic', label: 'Traffic' },
  // Beside Traffic: how visible each clinic is to patients, from Google's side.
  { to: '/google', label: 'Google' },
  // Google plus the public page and directories, scored: the report clinics get monthly.
  { to: '/presence', label: 'Presence' },
  { to: '/leads', label: 'Leads' },
  // The company's own sales board. "Leads" above is the contact-us inbox (patient enquiries
  // handed to clinics); this is clinics the company is selling to. Two different things that
  // both happen to be called leads, hence the different label.
  { to: '/pipeline', label: 'Pipeline' },
  // The company's own people, and who generated or closed which sales lead.
  { to: '/staff', label: 'Staff' },
  { to: '/lead-credit', label: 'Lead credit' },
  // NRVN's own quotations and invoices to the customers it does web/software/SEO work for.
  { to: '/billing', label: 'Billing' },
];

export default function AppShell({ children }) {
  const { operator, logout, canWrite, canAccess } = usePlatformAuth();
  const isSales = operator?.role === 'PLATFORM_SALES';
  const navigate = useNavigate();

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: COLORS.backgroundPrimary }}>
      <AppBar position="sticky" sx={{ backgroundColor: COLORS.primaryDark, boxShadow: SHADOWS.sm }}>
        <Toolbar sx={{ gap: 2, flexWrap: 'wrap' }}>
          <Typography variant="h6" sx={{ fontWeight: 800, mr: 2 }}>
            Dev Portal
          </Typography>

          <Box sx={{ display: 'flex', gap: 0.5, flexGrow: 1, flexWrap: 'wrap' }}>
            {NAV.filter((item) => canAccess(item.to)).map((item) => (
              <Button
                key={item.to}
                component={NavLink}
                to={item.to}
                sx={{
                  color: 'rgba(255,255,255,0.75)',
                  '&.active': {
                    color: '#fff',
                    backgroundColor: 'rgba(255,255,255,0.14)',
                  },
                }}
              >
                {item.label}
              </Button>
            ))}
          </Box>

          {/* The role is shown, not hidden, because it changes what the portal will let you do -
              an operator who can't find the suspend button should be able to see why. */}
          <Tooltip
            title={
              canWrite
                ? 'PLATFORM_ADMIN - may change clinic status, assign leads and work the pipeline'
                : isSales
                  ? 'PLATFORM_SALES - Usage, Leads and Pipeline only; may work the pipeline'
                  : 'PLATFORM_SUPPORT - read-only; write actions are disabled'
            }
          >
            <Chip
              size="small"
              label={operator?.role || 'unknown role'}
              sx={{
                color: '#fff',
                backgroundColor: canWrite ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.28)',
                fontWeight: 600,
              }}
            />
          </Tooltip>

          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.85)' }}>
            {operator?.username}
          </Typography>

          {canWrite && (
            <Button size="small" component={NavLink} to="/change-password" sx={{ color: 'rgba(255,255,255,0.85)' }}>
              Password
            </Button>
          )}

          <Button
            size="small"
            variant="outlined"
            sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.5)' }}
            onClick={() => {
              logout();
              navigate('/login', { replace: true });
            }}
          >
            Sign out
          </Button>
        </Toolbar>
      </AppBar>

      <Box sx={{ maxWidth: LAYOUT.containerMaxWidth, mx: 'auto', px: { xs: 2, md: 3 }, py: 3 }}>
        {children}
      </Box>
    </Box>
  );
}
