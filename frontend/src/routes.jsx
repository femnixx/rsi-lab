import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import LoginPage from './pages/Login.jsx';
import ActivateAccountPage from './pages/ActivateAccount.jsx';
import RequireRole from './components/RequireRole.jsx';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { path: 'login', element: <LoginPage /> },
      { path: 'activate', element: <ActivateAccountPage /> },
      {
        element: <RequireRole allowedRoles={['student', 'admin']} />,
        children: [],
      },
    ],
  },
]);

export default function Routes() {
  return <RouterProvider router={router} />;
}
