import React from 'react';
import { Link, useLocation } from 'wouter';
import { BoltIcon, Gauge, ChartLineIcon, HistoryIcon, Laptop, ServerIcon, CogIcon, KeyIcon, LogOut, UserIcon, SettingsIcon, LayoutDashboardIcon, BarChart3Icon } from 'lucide-react';

const Sidebar: React.FC = () => {
  const [location] = useLocation();

  const isActive = (path: string) => {
    return location === path;
  };

  return (
    <div className="w-64 bg-[#232F3E] text-white flex flex-col flex-shrink-0 h-full">
      <div className="p-4 border-b border-[#31445C] flex items-center">
        <BoltIcon className="text-[#FF9900] mr-2" />
        <h1 className="font-semibold text-xl">Lambda Analyzer</h1>
      </div>
      
      <nav className="px-4 py-2 flex-1 overflow-y-auto">
        <div className="mb-6">
          <h2 className="text-neutral-300 text-xs uppercase tracking-wider py-2">Main</h2>
          <ul>
            <li className="mb-2">
              <Link href="/">
                <a className={`flex items-center px-3 py-2 rounded-md ${isActive('/') ? 'bg-[#31445C] text-white' : 'text-neutral-200 hover:bg-[#31445C]'}`}>
                  <LayoutDashboardIcon className="w-5 h-5 mr-2" />
                  <span>Dashboard</span>
                </a>
              </Link>
            </li>
            <li className="mb-2">
              <Link href="/config-analysis">
                <a className={`flex items-center px-3 py-2 rounded-md ${isActive('/config-analysis') ? 'bg-[#31445C] text-white' : 'text-neutral-200 hover:bg-[#31445C]'}`}>
                  <SettingsIcon className="w-5 h-5 mr-2" />
                  <span>Configuration Analyzer</span>
                </a>
              </Link>
            </li>
            <li className="mb-2">
              <Link href="/metrics">
                <a className={`flex items-center px-3 py-2 rounded-md ${isActive('/metrics') ? 'bg-[#31445C] text-white' : 'text-neutral-200 hover:bg-[#31445C]'}`}>
                  <BarChart3Icon className="w-5 h-5 mr-2" />
                  <span>Metrics</span>
                </a>
              </Link>
            </li>
            <li className="mb-2">
              <Link href="/history">
                <a className={`flex items-center px-3 py-2 rounded-md ${isActive('/history') ? 'bg-[#31445C] text-white' : 'text-neutral-200 hover:bg-[#31445C]'}`}>
                  <HistoryIcon className="w-5 h-5 mr-2" />
                  <span>History</span>
                </a>
              </Link>
            </li>
          </ul>
        </div>
        
        <div className="mb-6">
          <h2 className="text-neutral-300 text-xs uppercase tracking-wider py-2">Environments</h2>
          <ul>
            <li className="mb-2">
              <Link href="/environments/development">
                <a className={`flex items-center px-3 py-2 rounded-md ${isActive('/environments/development') ? 'bg-[#31445C] text-white' : 'text-neutral-200 hover:bg-[#31445C]'}`}>
                  <Laptop className="w-5 h-5 mr-2" />
                  <span>Development</span>
                </a>
              </Link>
            </li>
            <li className="mb-2">
              <Link href="/environments/production">
                <a className={`flex items-center px-3 py-2 rounded-md ${isActive('/environments/production') ? 'bg-[#31445C] text-white' : 'text-neutral-200 hover:bg-[#31445C]'}`}>
                  <ServerIcon className="w-5 h-5 mr-2" />
                  <span>Production</span>
                  <span className="ml-auto bg-[#FF9900] text-white px-1.5 py-0.5 text-xs rounded-full">10</span>
                </a>
              </Link>
            </li>
          </ul>
        </div>
        
        <div className="mb-6">
          <h2 className="text-neutral-300 text-xs uppercase tracking-wider py-2">Settings</h2>
          <ul>
            <li className="mb-2">
              <Link href="/settings/preferences">
                <a className={`flex items-center px-3 py-2 rounded-md ${isActive('/settings/preferences') ? 'bg-[#31445C] text-white' : 'text-neutral-200 hover:bg-[#31445C]'}`}>
                  <CogIcon className="w-5 h-5 mr-2" />
                  <span>Preferences</span>
                </a>
              </Link>
            </li>
            <li className="mb-2">
              <Link href="/settings/api-keys">
                <a className={`flex items-center px-3 py-2 rounded-md ${isActive('/settings/api-keys') ? 'bg-[#31445C] text-white' : 'text-neutral-200 hover:bg-[#31445C]'}`}>
                  <KeyIcon className="w-5 h-5 mr-2" />
                  <span>API Keys</span>
                </a>
              </Link>
            </li>
          </ul>
        </div>
      </nav>
      
      <div className="p-4 border-t border-[#31445C]">
        <div className="flex items-center">
          <div className="w-8 h-8 rounded-full bg-neutral-400 flex items-center justify-center text-white">
            <UserIcon className="w-4 h-4" />
          </div>
          <div className="ml-2">
            <p className="text-sm font-medium text-white">Admin User</p>
            <p className="text-xs text-neutral-300">AWS Admin</p>
          </div>
          <div className="ml-auto text-neutral-300 hover:text-white cursor-pointer">
            <LogOut className="w-4 h-4" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
