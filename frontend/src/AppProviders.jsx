import { AuthProvider } from './context/AuthContext';
import { QueryProvider } from './providers/QueryProvider';

export const AppProviders = ({ children }) => (
  <AuthProvider>
    <QueryProvider>{children}</QueryProvider>
  </AuthProvider>
);
