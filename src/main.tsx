import {createRoot} from 'react-dom/client';
import {AdminPortal} from './admin/AdminPortal';
import App from './user/App';
import './index.css';
import { installLorenaImageLoader } from './lorenaImageLoader';

installLorenaImageLoader();

const isAdminRoute = window.location.pathname.startsWith('/admin');

createRoot(document.getElementById('root')!).render(
  isAdminRoute ? <AdminPortal /> : <App />
);
