// The React-free entry `trade-chart-kit/alerts`: only the price alerts plugin, for a host app
// without React. The main entry exports the same names too.
export {
  LIGHT_ALERT_COLORS,
  UserPriceAlerts,
} from './alerts/plugin/user-price-alerts';
export type {
  UserAlertInfo,
  UserPriceAlertsColors,
  UserPriceAlertsOptions,
} from './alerts/plugin/user-price-alerts';
export { DARK_ALERT_COLORS } from './alerts/plugin/colors';
export type { AlertPlusPoint } from './core/types';
