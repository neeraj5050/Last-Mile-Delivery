import { DeliveryOrder } from './types';

const OFFLINE_MANIFEST_KEY = 'mappls_offline_manifest';
const PENDING_SYNC_ACTIONS_KEY = 'mappls_pending_sync_actions';

export interface PendingSyncAction {
  id: string;
  orderId: string;
  type: 'DELIVERED' | 'FAILED';
  timestamp: string;
  reason?: string;
  proofData?: {
    otp?: string;
    customerSignature?: string;
    photoAttached?: boolean;
  };
}

export const offlineStore = {
  // Save active manifest to local storage
  saveManifest: (orders: DeliveryOrder[]) => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(OFFLINE_MANIFEST_KEY, JSON.stringify(orders));
    } catch (e) {
      console.warn('Failed to save offline manifest', e);
    }
  },

  // Retrieve cached offline manifest
  getManifest: (): DeliveryOrder[] | null => {
    if (typeof window === 'undefined') return null;
    try {
      const data = localStorage.getItem(OFFLINE_MANIFEST_KEY);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      return null;
    }
  },

  // Queue offline delivery action to be synced when online
  queueOfflineAction: (action: Omit<PendingSyncAction, 'id' | 'timestamp'>) => {
    if (typeof window === 'undefined') return;
    try {
      const existing = offlineStore.getPendingActions();
      const newAction: PendingSyncAction = {
        ...action,
        id: `act_${Date.now()}`,
        timestamp: new Date().toISOString(),
      };
      localStorage.setItem(PENDING_SYNC_ACTIONS_KEY, JSON.stringify([...existing, newAction]));
    } catch (e) {
      console.warn('Failed to queue offline action', e);
    }
  },

  // Get list of pending offline actions
  getPendingActions: (): PendingSyncAction[] => {
    if (typeof window === 'undefined') return [];
    try {
      const data = localStorage.getItem(PENDING_SYNC_ACTIONS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  },

  // Clear pending actions after sync
  clearPendingActions: () => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(PENDING_SYNC_ACTIONS_KEY);
  },
};
