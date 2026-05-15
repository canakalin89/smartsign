import { createClient } from '@base44/sdk';
import { appParams } from '@/lib/app-params';

const { appId, token, functionsVersion, appBaseUrl } = appParams;

console.log('[Base44] appParams:', { appId, token: token ? '***' : null, functionsVersion, appBaseUrl });

//Create a client with authentication required
export const base44 = createClient({
  appId,
  token,
  functionsVersion,
  requiresAuth: false,
  ...(appBaseUrl ? { appBaseUrl } : {})
});

console.log('[Base44] client created, entities:', Object.keys(base44.entities || {}));
