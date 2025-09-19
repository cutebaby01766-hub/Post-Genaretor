
import React from 'react';
import type { Page } from '../types';
import { Page as PageEnum } from '../types';
import HomeIcon from './icons/HomeIcon';
import SettingsIcon from './icons/SettingsIcon';

interface HeaderProps {
  activePage: Page;
  setPage: (page: Page) => void;
  apiKeySet: boolean;
}

const Header: React.FC<HeaderProps> = ({ activePage, setPage, apiKeySet }) => {
  const NavButton = ({ page, icon, children }: { page: Page; icon: React.ReactNode; children: React.ReactNode }) => {
    const isActive = activePage === page;
    const isDisabled = page === PageEnum.Home && !apiKeySet;
    const buttonClasses = `
      flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors
      ${isActive ? 'bg-indigo-600 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white'}
      ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}
    `;

    return (
      <button onClick={() => !isDisabled && setPage(page)} disabled={isDisabled} className={buttonClasses}>
        {icon}
        {children}
      </button>
    );
  };

  return (
    <header className="bg-gray-800/50 backdrop-blur-sm sticky top-0 z-10">
      <nav className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <h1 className="text-xl font-bold text-white">Bangla Social Scheduler</h1>
          </div>
          <div className="flex items-center gap-4">
            <NavButton page={PageEnum.Home} icon={<HomeIcon className="w-5 h-5" />}>
              Home
            </NavButton>
            <NavButton page={PageEnum.Settings} icon={<SettingsIcon className="w-5 h-5" />}>
              Settings
            </NavButton>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Header;
