import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import MemberDashboard from './pages/member/Dashboard';
import MemberFile from './pages/member/FileView';
import PayNow from './pages/member/PayNow';
import MemberPayments from './pages/member/Payments';
import MemberNotices from './pages/member/Notices';
import Profile from './pages/member/Profile';
import AdminDashboard from './pages/admin/Dashboard';
import AdminFiles from './pages/admin/Files';
import NewFile from './pages/admin/NewFile';
import AdminFileDetail from './pages/admin/FileDetail';
import AdminMembers from './pages/admin/Members';
import AdminPayments from './pages/admin/Payments';
import Defaulters from './pages/admin/Defaulters';
import AdminNotices from './pages/admin/Notices';
import ReceiptPage from './pages/ReceiptPage';
import ChallanPage from './pages/ChallanPage';

function Guard({ role, children }) {
  const { session } = useAuth();
  if (!session) return <Navigate to="/login" replace />;
  if (role && session.role !== role) return <Navigate to={session.role === 'admin' ? '/admin' : '/member'} replace />;
  return children;
}

export default function App() {
  const { session } = useAuth();
  const home = !session ? '/login' : session.role === 'admin' ? '/admin' : '/member';

  return (
    <Routes>
      <Route path="/login" element={session ? <Navigate to={home} replace /> : <Login />} />

      <Route path="/member" element={<Guard role="member"><Layout role="member" /></Guard>}>
        <Route index element={<MemberDashboard />} />
        <Route path="files/:fileId" element={<MemberFile />} />
        <Route path="pay" element={<PayNow />} />
        <Route path="payments" element={<MemberPayments />} />
        <Route path="notices" element={<MemberNotices />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      <Route path="/admin" element={<Guard role="admin"><Layout role="admin" /></Guard>}>
        <Route index element={<AdminDashboard />} />
        <Route path="files" element={<AdminFiles />} />
        <Route path="files/new" element={<NewFile />} />
        <Route path="files/:fileId" element={<AdminFileDetail />} />
        <Route path="members" element={<AdminMembers />} />
        <Route path="payments" element={<AdminPayments />} />
        <Route path="defaulters" element={<Defaulters />} />
        <Route path="notices" element={<AdminNotices />} />
      </Route>

      <Route path="/receipt/:paymentId" element={<Guard><ReceiptPage /></Guard>} />
      <Route path="/challan/:fileId" element={<Guard><ChallanPage /></Guard>} />
      <Route path="*" element={<Navigate to={home} replace />} />
    </Routes>
  );
}
