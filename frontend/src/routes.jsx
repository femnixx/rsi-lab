import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import LoginPage from './pages/Login.jsx';
import ActivateAccountPage from './pages/ActivateAccount.jsx';
import RequireRole from './components/RequireRole.jsx';
import WorkshopListPage from './pages/WorkshopListPage.jsx';
import RegistrationFormPage from './pages/RegistrationFormPage.jsx';
import MyRegistrationsPage from './pages/MyRegistrationsPage.jsx';
import AttendanceFormPage from './pages/AttendanceFormPage.jsx';
import MyParticipationPage from './pages/MyParticipationPage.jsx';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { path: 'login', element: <LoginPage /> },
      { path: 'activate', element: <ActivateAccountPage /> },
      {
        element: <RequireRole allowedRoles={['student', 'admin']} />,
        children: [
          { path: '', element: <WorkshopListPage /> },
          { path: 'register', element: <RegistrationFormPage /> },
          { path: 'registrations/me', element: <MyRegistrationsPage /> },
          { path: 'attendance/:workshopId', element: <AttendanceFormPage /> },
          { path: 'participation/me', element: <MyParticipationPage /> },
        ],
      },
    ],
  },
]);

export default function Routes() {
  return <RouterProvider router={router} />;
}
