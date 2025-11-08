import React from 'react';
import type { HistoryItem } from '../types';
import { DownloadIcon, TrashIcon } from './ui';

interface HistoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    history: HistoryItem[];
    onRegenerate: (item: HistoryItem) => void;
    onDownload: (imageUrl: string) => void;
    onDelete: (id: string) => void;
}

const HistoryModal: React.FC<HistoryModalProps> = ({ isOpen, onClose, history, onRegenerate, onDownload, onDelete }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4 animate-fadeIn" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="history-modal-title">
            <style>{`@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } } .animate-fadeIn { animation: fadeIn 0.3s ease-out; }`}</style>
            <div className="relative bg-white rounded-lg shadow-2xl max-w-4xl w-full p-6 sm:p-8 flex flex-col max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
                <div className="flex-shrink-0 flex justify-between items-center mb-6">
                    <h2 id="history-modal-title" className="text-2xl font-bold text-gray-800">Generation History</h2>
                    <button 
                        onClick={onClose} 
                        className="h-8 w-8 bg-gray-100 rounded-full flex items-center justify-center text-gray-600 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-teal-500" 
                        aria-label="Close history modal" 
                        title="Close">
                        <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
                
                <div className="flex-grow overflow-y-auto space-y-6 pr-2">
                    {history.length > 0 ? (
                        [...history].reverse().map((item) => ( // Show most recent first
                            <div key={item.id} className="p-4 border border-gray-200 rounded-lg">
                                <div className="flex justify-between items-start mb-3">
                                    <div className="flex-1">
                                        <p className="font-mono text-sm text-gray-700 bg-gray-100 p-2 rounded-md">{item.prompt}</p>
                                        <p className="text-xs text-gray-500 mt-2">
                                            {new Date(item.timestamp).toLocaleString()} &bull; {item.numberOfImages} image(s)
                                        </p>
                                    </div>
                                    <div className="ml-4 flex-shrink-0 flex items-center space-x-2">
                                        <button
                                            onClick={() => onRegenerate(item)}
                                            className="bg-teal-500 text-white text-sm font-bold py-2 px-3 rounded-lg hover:bg-teal-600 transition-colors"
                                        >
                                            Re-generate
                                        </button>
                                        <button
                                            onClick={() => onDelete(item.id)}
                                            className="p-2 rounded-full text-gray-400 hover:bg-red-100 hover:text-red-600 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                                            aria-label="Delete history item"
                                            title="Delete"
                                        >
                                            <TrashIcon className="h-5 w-5" />
                                        </button>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                    {item.images.map((src, index) => (
                                        <div key={index} className="relative group aspect-[9/16]">
                                            <img src={src} alt={`Generated image ${index + 1}`} className="object-cover w-full h-full rounded-md"/>
                                            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-60 transition-opacity duration-300 flex items-center justify-center rounded-md">
                                                <button onClick={() => onDownload(src)} className="p-3 bg-white/90 rounded-full text-gray-800 hover:bg-white shadow-md transition-transform transform hover:scale-110 opacity-0 group-hover:opacity-100" aria-label="Download image" title="Download">
                                                    <DownloadIcon className="h-5 w-5" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="text-center text-gray-500 py-10">Your generation history is empty.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default HistoryModal;