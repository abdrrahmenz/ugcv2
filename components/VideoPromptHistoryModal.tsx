import React, { useState, useCallback } from 'react';
import type { VideoPromptHistoryItem } from '../types';
import { TrashIcon } from './ui';

interface VideoPromptHistoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    history: VideoPromptHistoryItem[];
    onDelete: (id: string) => void;
}

const VideoPromptHistoryModal: React.FC<VideoPromptHistoryModalProps> = ({ isOpen, onClose, history, onDelete }) => {
    const [copiedId, setCopiedId] = useState<string | null>(null);

    const handleCopy = useCallback((id: string, text: string) => {
        navigator.clipboard.writeText(text);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    }, []);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4 animate-fadeIn" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="video-prompt-history-title">
            <style>{`@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } } .animate-fadeIn { animation: fadeIn 0.3s ease-out; }`}</style>
            <div className="relative bg-white rounded-lg shadow-2xl max-w-4xl w-full p-6 sm:p-8 flex flex-col max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
                <div className="flex-shrink-0 flex justify-between items-center mb-6">
                    <h2 id="video-prompt-history-title" className="text-2xl font-bold text-gray-800">Video Prompt History</h2>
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
                        history.map((item) => (
                            <div key={item.id} className="flex flex-col sm:flex-row gap-4 p-4 border border-gray-200 rounded-lg">
                                <img src={item.sourceImage} alt="Source for prompt" className="w-24 h-40 object-cover rounded-md flex-shrink-0"/>
                                <div className="flex-grow flex flex-col">
                                    <p className="text-xs text-gray-500 mb-2">
                                        {new Date(item.timestamp).toLocaleString()}
                                    </p>
                                    <textarea
                                        readOnly
                                        value={item.prompt}
                                        className="flex-grow w-full p-2 bg-gray-50 border border-gray-300 rounded-md resize-none font-mono text-xs focus:outline-none focus:ring-1 focus:ring-teal-500"
                                        rows={5}
                                        aria-label="Generated video prompt"
                                    />
                                    <div className="mt-2 self-end flex items-center space-x-2">
                                        <button
                                            onClick={() => handleCopy(item.id, item.prompt)}
                                            className="bg-teal-500 text-white text-sm font-bold py-1.5 px-3 rounded-lg hover:bg-teal-600 transition-colors w-28"
                                        >
                                            {copiedId === item.id ? 'Copied!' : 'Copy'}
                                        </button>
                                        <button
                                            onClick={() => onDelete(item.id)}
                                            className="p-1.5 rounded-full text-gray-400 hover:bg-red-100 hover:text-red-600 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                                            aria-label="Delete prompt history item"
                                            title="Delete"
                                        >
                                            <TrashIcon className="h-5 w-5" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="text-center text-gray-500 py-10">Your video prompt history is empty.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default VideoPromptHistoryModal;