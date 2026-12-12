import { Outlet } from 'react-router-dom';
import AppLayout from './AppLayout.jsx';

export default function AppShell() {
  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  );
}
