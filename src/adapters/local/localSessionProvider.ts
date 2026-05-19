import type { SessionProvider } from '../../ports/SessionProvider';
import type { UserSession } from '../../types/api';
import { STORAGE_KEYS } from './storageKeys';

const DEFAULT_SESSION: UserSession = {
  userId: 'rm-beaumont',
  displayName: 'S. Beaumont',
  branch: 'Canary Wharf',
  role: 'RM',
};

export const DEMO_SESSIONS: UserSession[] = [
  DEFAULT_SESSION,
  { userId: 'rm-patel', displayName: 'R. Patel', branch: 'Mayfair', role: 'RM' },
  { userId: 'rm-ferrara', displayName: 'M. Ferrara', branch: 'Edinburgh', role: 'RM' },
  { userId: 'rm-kovacs', displayName: 'A. Kovacs', branch: 'Manchester', role: 'RM' },
];

export function createLocalSessionProvider(): SessionProvider {
  return {
    async getSession() {
      const raw = localStorage.getItem(STORAGE_KEYS.session);
      if (!raw) {
        localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(DEFAULT_SESSION));
        return DEFAULT_SESSION;
      }
      return JSON.parse(raw) as UserSession;
    },
    async setSession(session: UserSession) {
      localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(session));
    },
  };
}
