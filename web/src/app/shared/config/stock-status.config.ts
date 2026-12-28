import { StockStatus } from '../api/types/types';
import { BadgeVariant } from '../components/badge/badge';

export interface StatusConfig {
  label: string;
  variant: BadgeVariant;
}

export const DEFAULT_STATUS_CONFIG: StatusConfig = {
  label: 'Inconnu',
  variant: 'default',
};

export const STATUS_CONFIG: Record<StockStatus, StatusConfig> = {
  NORMAL: { label: 'En stock', variant: 'primary' },
  FAIBLE: { label: 'Faible', variant: 'warning' },
  RUPTURE: { label: 'Rupture', variant: 'danger' },
};
