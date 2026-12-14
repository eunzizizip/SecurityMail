import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Splash from './pages/Splash';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Inbox from './pages/Inbox';
import Compose from './pages/Compose';
import History from './pages/History';
import Admin from './pages/Admin';
import { getUser } from './auth';

const Private = ({ children }) =>
  localStorage.getItem('token') ? children : <Navigate to="/login" />;

const AdminOnly = ({ children }) =>
  getUser()?.role === 'admin' ? children : <Navigate to="/inbox" />;

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Splash />} />
        <Route path="/home" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/inbox" element={<Private><Inbox /></Private>} />
        <Route path="/compose" element={<Private><Compose /></Private>} />
        <Route path="*" element={<Navigate to="/" />} />
        <Route path="/history" element={<Private><History /></Private>} />
        <Route path="/admin" element={<Private><AdminOnly><Admin /></AdminOnly></Private>} />
      </Routes>
    </BrowserRouter>
  );
}