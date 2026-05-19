import type { UserSession } from '../types/api';

export interface SessionProvider {
  getSession(): Promise<UserSession>;
  setSession(session: UserSession): Promise<void>;
}
