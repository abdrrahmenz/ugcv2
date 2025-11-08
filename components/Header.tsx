
import React from 'react';
import { InfoIcon, DocumentTextIcon } from './ui';

type Tab = 'model'| 'pose' | 'custom' | 'tryon' | 'json';

interface HeaderProps {
    activeTab: Tab;
    setActiveTab: (tab: Tab) => void;
    onInfoClick: () => void;
    onVideoPromptHistoryClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab, onInfoClick, onVideoPromptHistoryClick }) => {
    
    const getButtonClasses = (tabName: Tab) => {
        const baseClasses = "px-3 sm:px-4 md:px-6 py-2 text-xs sm:text-sm font-semibold rounded-lg focus:outline-none transition-all duration-200 whitespace-nowrap";
        if (activeTab === tabName) {
            return `${baseClasses} bg-black text-white shadow-md`;
        }
        return `${baseClasses} bg-white text-gray-600 border border-dashed border-gray-400 hover:bg-gray-100`;
    };

    return (
        <header className="mb-8 flex justify-between items-center">
            <div className="flex space-x-1 sm:space-x-2">
                <button 
                    onClick={() => setActiveTab('model')}
                    className={getButtonClasses('model')}
                    aria-pressed={activeTab === 'model'}
                >
                    Model
                </button>
                <button 
                    onClick={() => setActiveTab('tryon')}
                    className={getButtonClasses('tryon')}
                    aria-pressed={activeTab === 'tryon'}
                >
                    Try On
                </button>
                <button 
                    onClick={() => setActiveTab('pose')}
                    className={getButtonClasses('pose')}
                    aria-pressed={activeTab === 'pose'}
                >
                    Pose
                </button>
                <button 
                    onClick={() => setActiveTab('custom')}
                    className={getButtonClasses('custom')}
                    aria-pressed={activeTab === 'custom'}
                >
                    Custom
                </button>
                <button 
                    onClick={() => setActiveTab('json')}
                    className={getButtonClasses('json')}
                    aria-pressed={activeTab === 'json'}
                >
                    Json
                </button>
                
            </div>
            <div className="flex items-center space-x-2">
                <button
                    onClick={onVideoPromptHistoryClick}
                    className="p-2 rounded-full text-gray-500 hover:bg-gray-200 hover:text-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
                    aria-label="Show video prompt history"
                    title="Prompt History"
                >
                    <DocumentTextIcon className="h-6 w-6" />
                </button>
                <button
                    onClick={onInfoClick}
                    className="p-2 rounded-full text-gray-500 hover:bg-gray-200 hover:text-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
                    aria-label="Show application information"
                    title="About this app"
                >
                    <InfoIcon className="h-6 w-6" />
                </button>
            </div>
        </header>
    );
};

export default Header;