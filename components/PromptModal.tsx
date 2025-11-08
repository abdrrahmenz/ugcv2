import React, { useCallback, useState } from 'react';
import { LoadingSpinner } from './ui';

interface PromptModalProps {
    isOpen: boolean;
    onClose: () => void;
    promptText: string | null;
    isLoading: boolean;
    error: string | null;
}

const PromptModal: React.FC<PromptModalProps> = ({ isOpen, onClose, promptText, isLoading, error }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = useCallback(() => {
        if (promptText) {
            navigator.clipboard.writeText(promptText);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    }, [promptText]);

    if (!isOpen) return null;

    const handleClose = () => {
        setCopied(false);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4 animate-fadeIn" onClick={handleClose} role="dialog" aria-modal="true" aria-labelledby="prompt-modal-title">
            <style>{`@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } } .animate-fadeIn { animation: fadeIn 0.3s ease-out; }`}</style>
            <div className="relative bg-white rounded-lg shadow-2xl max-w-lg w-full p-6 sm:p-8 flex flex-col max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
                <h2 id="prompt-modal-title" className="flex-shrink-0 text-2xl font-bold text-gray-800 mb-4">VEO Video Prompt</h2>
                
                <div className="flex-grow overflow-y-auto space-y-4 text-gray-600 pr-2 min-h-[150px] flex items-center justify-center">
                    {isLoading ? (
                        <LoadingSpinner message="Generating prompt..." />
                    ) : error ? (
                        <p className="text-red-500 text-center">{error}</p>
                    ) : (
                        <textarea
                            readOnly
                            value={promptText || ''}
                            className="w-full h-48 p-3 bg-gray-50 border border-gray-300 rounded-md resize-none font-mono text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                            aria-label="Generated video prompt"
                        />
                    )}
                </div>

                <div className="flex-shrink-0 flex items-center justify-between mt-6">
                    <button 
                        onClick={handleClose} 
                        className="bg-gray-200 text-gray-700 font-bold py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors" 
                        aria-label="Close prompt modal">
                        Close
                    </button>
                    <button
                        onClick={handleCopy}
                        disabled={!promptText || isLoading}
                        className="bg-teal-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-teal-600 disabled:bg-teal-300 disabled:cursor-not-allowed transition-colors"
                    >
                        {copied ? 'Copied!' : 'Copy to Clipboard'}
                    </button>
                </div>

                <button 
                    onClick={handleClose} 
                    className="absolute top-4 right-4 h-8 w-8 bg-gray-100 rounded-full flex items-center justify-center text-gray-600 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-teal-500" 
                    aria-label="Close prompt modal" 
                    title="Close">
                    <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
        </div>
    );
};

export default PromptModal;