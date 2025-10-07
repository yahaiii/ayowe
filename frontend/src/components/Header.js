import React from 'react';

const Header = () => {
  return (
    <header className="bg-ayewo-blue text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <h1 className="text-2xl font-bold">
                🛰️ AyéWò
              </h1>
            </div>
            <div className="ml-4">
              <p className="text-blue-100 text-sm">
                Satellite Change Detection for Nigeria
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <div className="text-sm font-medium">Open Source</div>
              <div className="text-xs text-blue-200">v0.1.0 MVP</div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;