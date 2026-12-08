import React, { useState } from 'react';
import { Boxes, Pill, BarChart3, Bell } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import InventoryManager from './InventoryManager';
import PharmacyManager from '../Pharmacy/PharmacyManager';
import ReportsPanel from '../../components/common/ReportsPanel';
import NotificationsPanel from '../../components/common/NotificationsPanel';

const navItems = [
  { id: 'inventory', label: 'Medical Inventory', icon: Boxes },
  { id: 'pharmacy', label: 'Pharmacy & Dispensing', icon: Pill },
  { id: 'reports', label: 'Stock Reports', icon: BarChart3 },
  { id: 'notifications', label: 'Stock Alerts', icon: Bell },
];

const InventoryDashboard = () => {
  const [activeTab, setActiveTab] = useState('inventory');

  return (
    <DashboardLayout
      title="Inventory & Pharmacy Staff Portal"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {activeTab === 'inventory' && <InventoryManager />}
      {activeTab === 'pharmacy' && <PharmacyManager />}
      {activeTab === 'reports' && <ReportsPanel />}
      {activeTab === 'notifications' && <NotificationsPanel />}
    </DashboardLayout>
  );
};

export default InventoryDashboard;
