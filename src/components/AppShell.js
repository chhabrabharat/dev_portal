import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Tooltip from '@mui/material/Tooltip';
import Avatar from '@mui/material/Avatar';
import ButtonBase from '@mui/material/ButtonBase';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Divider from '@mui/material/Divider';
import Paper from '@mui/material/Paper';
import BottomNavigation from '@mui/material/BottomNavigation';
import BottomNavigationAction from '@mui/material/BottomNavigationAction';
import useMediaQuery from '@mui/material/useMediaQuery';
import SpaceDashboardOutlined from '@mui/icons-material/SpaceDashboardOutlined';
import LocalHospitalOutlined from '@mui/icons-material/LocalHospitalOutlined';
import ManageAccountsOutlined from '@mui/icons-material/ManageAccountsOutlined';
import QueryStatsOutlined from '@mui/icons-material/QueryStatsOutlined';
import InsightsOutlined from '@mui/icons-material/InsightsOutlined';
import Google from '@mui/icons-material/Google';
import TravelExploreOutlined from '@mui/icons-material/TravelExploreOutlined';
import InboxOutlined from '@mui/icons-material/InboxOutlined';
import ViewKanbanOutlined from '@mui/icons-material/ViewKanbanOutlined';
import BadgeOutlined from '@mui/icons-material/BadgeOutlined';
import EmojiEventsOutlined from '@mui/icons-material/EmojiEventsOutlined';
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined';
import KeyOutlined from '@mui/icons-material/KeyOutlined';
import LogoutOutlined from '@mui/icons-material/LogoutOutlined';
import ExpandMore from '@mui/icons-material/ExpandMore';
import { usePlatformAuth } from '../context/PlatformAuthContext';
import { COLORS, LAYOUT, SHADOWS } from '../styles/js/styleConstants';

const NAV = [
  // The landing page after login: platform-wide numbers by day, week or month.
  { to: '/dashboard', label: 'Dashboard', icon: SpaceDashboardOutlined },
  { to: '/clinics', label: 'Clinics', icon: LocalHospitalOutlined },
  // Status, plan, features and entitlements per clinic (the lifecycle side of the same clinics).
  { to: '/accounts', label: 'Accounts', icon: ManageAccountsOutlined },
  { to: '/usage', label: 'Usage', icon: QueryStatsOutlined },
  // Next to Usage rather than beside Leads: both answer "is this clinic getting anything out of
  // us", one from inside the app and one from the public page.
  { to: '/traffic', label: 'Traffic', icon: InsightsOutlined },
  // Beside Traffic: how visible each clinic is to patients, from Google's side.
  { to: '/google', label: 'Google', icon: Google },
  // Google plus the public page and directories, scored: the report clinics get monthly.
  { to: '/presence', label: 'Presence', icon: TravelExploreOutlined },
  { to: '/leads', label: 'Leads', icon: InboxOutlined },
  // The company's own sales board. "Leads" above is the contact-us inbox (patient enquiries
  // handed to clinics); this is clinics the company is selling to. Two different things that
  // both happen to be called leads, hence the different label.
  { to: '/pipeline', label: 'Pipeline', icon: ViewKanbanOutlined },
  // The company's own people, and who generated or closed which sales lead.
  { to: '/staff', label: 'Staff', icon: BadgeOutlined },
  { to: '/lead-credit', label: 'Lead credit', icon: EmojiEventsOutlined },
  // NRVN's own quotations and invoices to the customers it does web/software/SEO work for.
  { to: '/billing', label: 'Billing', icon: ReceiptLongOutlined },
];

/**
 * On a phone the bottom bar holds these first (whichever the role can open), up to BOTTOM_SLOTS;
 * every other page is under the user name at the top. Order here is the order in the bar.
 */
const BOTTOM_FIRST = ['/dashboard', '/clinics', '/pipeline', '/billing'];
const BOTTOM_SLOTS = 4;

const SIDEBAR_WIDTH = 232;
const BOTTOM_BAR_HEIGHT = 64;

/** "/clinics/12" belongs to "/clinics"; "/clinics/stats" too. */
const isActive = (pathname, to) => pathname === to || pathname.startsWith(`${to}/`);

function roleHint(canWrite, isSales) {
  if (canWrite) return 'PLATFORM_ADMIN - may change clinic status, assign leads and work the pipeline';
  if (isSales) return 'PLATFORM_SALES - Usage, Leads and Pipeline only; may work the pipeline';
  return 'PLATFORM_SUPPORT - read-only; write actions are disabled';
}

export default function AppShell({ children }) {
  const { operator, logout, canWrite, canAccess } = usePlatformAuth();
  const isSales = operator?.role === 'PLATFORM_SALES';
  const navigate = useNavigate();
  const { pathname } = useLocation();
  // md (900px) and up: sidebar. Below: top bar + bottom bar.
  const desktop = useMediaQuery('(min-width:900px)');
  const [menuAnchor, setMenuAnchor] = useState(null);

  const items = NAV.filter((item) => canAccess(item.to));
  const bottom = [
    ...BOTTOM_FIRST.map((to) => items.find((i) => i.to === to)).filter(Boolean),
    ...items.filter((i) => !BOTTOM_FIRST.includes(i.to)),
  ].slice(0, BOTTOM_SLOTS);
  const overflow = items.filter((i) => !bottom.includes(i));

  const signOut = () => {
    setMenuAnchor(null);
    logout();
    navigate('/login', { replace: true });
  };

  // The role is shown, not hidden, because it changes what the portal will let you do - an
  // operator who can't find the suspend button should be able to see why.
  const roleChip = (
    <Tooltip title={roleHint(canWrite, isSales)}>
      <Chip
        size="small"
        label={operator?.role || 'unknown role'}
        sx={{
          color: '#fff',
          backgroundColor: canWrite ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.28)',
          fontWeight: 600,
          maxWidth: '100%',
        }}
      />
    </Tooltip>
  );

  const initial = (operator?.username || '?').charAt(0).toUpperCase();

  if (desktop) {
    return (
      <Box sx={{ minHeight: '100vh', backgroundColor: COLORS.backgroundPrimary }}>
        <Box
          component="nav"
          aria-label="Main"
          sx={{
            position: 'fixed', top: 0, left: 0, bottom: 0, width: SIDEBAR_WIDTH, zIndex: 1100,
            backgroundColor: COLORS.primaryDark, color: '#fff', boxShadow: SHADOWS.sm,
            display: 'flex', flexDirection: 'column',
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 800, px: 2.5, py: 2 }}>Dev Portal</Typography>

          <Box sx={{ flex: 1, overflowY: 'auto', px: 1.25 }}>
            {items.map((item) => {
              const Icon = item.icon;
              const active = isActive(pathname, item.to);
              return (
                <ButtonBase
                  key={item.to}
                  component={NavLink}
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  sx={{
                    width: '100%', justifyContent: 'flex-start', gap: 1.5, px: 1.5, py: 1, mb: 0.25,
                    borderRadius: 1.5, fontSize: 14, fontWeight: active ? 700 : 500,
                    color: active ? '#fff' : 'rgba(255,255,255,0.75)',
                    backgroundColor: active ? 'rgba(255,255,255,0.16)' : 'transparent',
                    '&:hover': { backgroundColor: 'rgba(255,255,255,0.10)', color: '#fff' },
                  }}
                >
                  <Icon fontSize="small" />
                  {item.label}
                </ButtonBase>
              );
            })}
          </Box>

          <Box sx={{ borderTop: '1px solid rgba(255,255,255,0.15)', p: 2, display: 'grid', gap: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
              <Avatar sx={{ width: 32, height: 32, fontSize: 14, bgcolor: 'rgba(255,255,255,0.22)' }}>{initial}</Avatar>
              <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>{operator?.username}</Typography>
            </Box>
            <Box>{roleChip}</Box>
            <Box sx={{ display: 'flex', gap: 1 }}>
              {canWrite && (
                <Button size="small" component={NavLink} to="/change-password" sx={{ color: 'rgba(255,255,255,0.85)', px: 1 }}>
                  Password
                </Button>
              )}
              <Button
                size="small" variant="outlined" onClick={signOut}
                sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.5)', ml: 'auto' }}
              >
                Sign out
              </Button>
            </Box>
          </Box>
        </Box>

        <Box component="main" sx={{ ml: `${SIDEBAR_WIDTH}px` }}>
          <Box sx={{ maxWidth: LAYOUT.containerMaxWidth, mx: 'auto', px: 3, py: 3 }}>{children}</Box>
        </Box>
      </Box>
    );
  }

  const bottomValue = bottom.find((i) => isActive(pathname, i.to))?.to || false;
  const overflowActive = overflow.find((i) => isActive(pathname, i.to));

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: COLORS.backgroundPrimary }}>
      <AppBar position="sticky" sx={{ backgroundColor: COLORS.primaryDark, boxShadow: SHADOWS.sm }}>
        <Toolbar sx={{ gap: 1, minHeight: 56 }}>
          <Typography variant="h6" sx={{ fontWeight: 800, fontSize: 18 }}>Dev Portal</Typography>
          {overflowActive && (
            <Typography variant="body2" noWrap sx={{ color: 'rgba(255,255,255,0.75)', ml: 0.5 }}>
              · {overflowActive.label}
            </Typography>
          )}
          <ButtonBase
            onClick={(e) => setMenuAnchor(e.currentTarget)}
            aria-haspopup="menu"
            aria-expanded={Boolean(menuAnchor)}
            aria-label="Account and more pages"
            sx={{ ml: 'auto', gap: 0.75, borderRadius: 5, pl: 0.5, pr: 1, py: 0.5, color: '#fff', minWidth: 0 }}
          >
            <Avatar sx={{ width: 30, height: 30, fontSize: 13, bgcolor: 'rgba(255,255,255,0.22)' }}>{initial}</Avatar>
            <Typography variant="body2" noWrap sx={{ fontWeight: 600, maxWidth: 120 }}>{operator?.username}</Typography>
            <ExpandMore fontSize="small" />
          </ButtonBase>
        </Toolbar>
      </AppBar>

      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{ sx: { minWidth: 230, maxHeight: '75vh' } }}
      >
        <Box sx={{ px: 2, py: 1 }}>
          <Typography variant="body2" sx={{ fontWeight: 700 }}>{operator?.username}</Typography>
          <Typography variant="caption" sx={{ color: COLORS.textMuted }}>{operator?.role}</Typography>
        </Box>
        {overflow.length > 0 && <Divider />}
        {overflow.map((item) => {
          const Icon = item.icon;
          return (
            <MenuItem
              key={item.to}
              component={NavLink}
              to={item.to}
              selected={isActive(pathname, item.to)}
              onClick={() => setMenuAnchor(null)}
            >
              <ListItemIcon><Icon fontSize="small" /></ListItemIcon>
              <ListItemText>{item.label}</ListItemText>
            </MenuItem>
          );
        })}
        <Divider />
        {canWrite && (
          <MenuItem component={NavLink} to="/change-password" onClick={() => setMenuAnchor(null)}>
            <ListItemIcon><KeyOutlined fontSize="small" /></ListItemIcon>
            <ListItemText>Change password</ListItemText>
          </MenuItem>
        )}
        <MenuItem onClick={signOut}>
          <ListItemIcon><LogoutOutlined fontSize="small" /></ListItemIcon>
          <ListItemText>Sign out</ListItemText>
        </MenuItem>
      </Menu>

      <Box
        component="main"
        sx={{
          px: 1.5, pt: 2,
          // Room for the bottom bar plus the phone's home-indicator inset.
          pb: `calc(${BOTTOM_BAR_HEIGHT + 16}px + env(safe-area-inset-bottom))`,
        }}
      >
        {children}
      </Box>

      <Paper
        elevation={8}
        sx={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 1100, pb: 'env(safe-area-inset-bottom)' }}
      >
        <BottomNavigation
          showLabels
          value={bottomValue}
          sx={{
            height: BOTTOM_BAR_HEIGHT,
            '& .Mui-selected': { color: COLORS.primary },
            '& .MuiBottomNavigationAction-label': { fontSize: 11, '&.Mui-selected': { fontSize: 11, fontWeight: 700 } },
          }}
        >
          {bottom.map((item) => {
            const Icon = item.icon;
            return (
              <BottomNavigationAction
                key={item.to}
                value={item.to}
                label={item.label}
                icon={<Icon />}
                component={NavLink}
                to={item.to}
                sx={{ minWidth: 0 }}
              />
            );
          })}
        </BottomNavigation>
      </Paper>
    </Box>
  );
}
