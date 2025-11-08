import React, { useState, useCallback, useEffect } from 'react';
import { generateImages, generatePoseImages, generateCustomPoseImages, generateVideoPromptFromImage, generateProductDescription, generateTryOnImages, generateVeoJson } from './services/geminiService';
import type { ImageFile, VideoPromptHistoryItem } from './types';
import type { PoseBackgroundConfig, ImageData } from './services/geminiService';
import { SelectInput, TextAreaInput, LoadingSpinner, DownloadIcon, ViewIcon, PoseIcon, ToolsIcon, UndoIcon } from './components/ui';
import Header from './components/Header';
import Footer from './components/Footer';
import InfoModal from './components/InfoModal';
import PromptModal from './components/PromptModal';
import VideoPromptHistoryModal from './components/VideoPromptHistoryModal';

const VIDEO_PROMPT_HISTORY_KEY = 'ugc-video-prompt-history';

const App: React.FC = () => {
    // General State
    const [activeTab, setActiveTab] = useState<'model' | 'pose' | 'custom' | 'tryon' | 'json'>('model');
    const [viewingImage, setViewingImage] = useState<string | null>(null);
    const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);

    // Model Tab State
    const [prompt, setPrompt] = useState<string>('');
    const [referenceImage, setReferenceImage] = useState<ImageFile | null>(null);
    const [generatedImages, setGeneratedImages] = useState<string[]>([]);
    const [isModelLoading, setIsModelLoading] = useState<boolean>(false);
    const [modelError, setModelError] = useState<string | null>(null);

    // Pose Tab State
    const [poseImage, setPoseImage] = useState<ImageFile | null>(null);
    const [poseType, setPoseType] = useState<'fashion' | 'non-fashion'>('fashion');
    const [poseCategory, setPoseCategory] = useState<'kepala' | 'badan' | 'tangan' | 'kaki'>('badan');
    const [poseResults, setPoseResults] = useState<string[]>([]);
    const [isPoseLoading, setIsPoseLoading] = useState<boolean>(false);
    const [poseError, setPoseError] = useState<string | null>(null);
    const [poseBackgroundType, setPoseBackgroundType] = useState<'bawaan' | 'custom'>('bawaan');
    const [customBackgroundSource, setCustomBackgroundSource] = useState<'prompt' | 'image'>('prompt');
    const [customBackgroundPrompt, setCustomBackgroundPrompt] = useState<string>('');
    const [customBackgroundImage, setCustomBackgroundImage] = useState<ImageFile | null>(null);

    // Custom Tab State
    const [customModelImage, setCustomModelImage] = useState<ImageFile | null>(null);
    const [customPosePrompt, setCustomPosePrompt] = useState<string>('');
    const [customResults, setCustomResults] = useState<string[]>([]);
    const [isCustomLoading, setIsCustomLoading] = useState<boolean>(false);
    const [customError, setCustomError] = useState<string | null>(null);

    // Try On Tab State
    const [tryOnProductImage, setTryOnProductImage] = useState<ImageFile | null>(null);
    const [tryOnModelImage, setTryOnModelImage] = useState<ImageFile | null>(null);
    const [productDescription, setProductDescription] = useState<string>('');
    const [isDescriptionLoading, setIsDescriptionLoading] = useState<boolean>(false);
    const [tryOnResults, setTryOnResults] = useState<string | null>(null);
    const [isTryOnLoading, setIsTryOnLoading] = useState<boolean>(false);
    const [tryOnError, setTryOnError] = useState<string | null>(null);
    const [tryOnCategory, setTryOnCategory] = useState<'mengenakan' | 'menggunakan' | 'memegang'>('mengenakan');


    // History State
    const [videoPromptHistory, setVideoPromptHistory] = useState<VideoPromptHistoryItem[]>([]);
    const [isVideoPromptHistoryModalOpen, setIsVideoPromptHistoryModalOpen] = useState(false);


    // Prompt Modal State
    const [isPromptModalOpen, setIsPromptModalOpen] = useState(false);
    const [generatedVideoPrompt, setGeneratedVideoPrompt] = useState<string | null>(null);
    const [promptLoading, setPromptLoading] = useState(false);
    const [promptError, setPromptError] = useState<string | null>(null);

    // JSON Tab State
    const [jsonImage, setJsonImage] = useState<ImageFile | null>(null);
    const [jsonAction, setJsonAction] = useState<string>('Berjalan perlahan');
    const [jsonDialogue, setJsonDialogue] = useState<string>('');
    const [generatedJson, setGeneratedJson] = useState<string | null>(null);
    const [isJsonLoading, setIsJsonLoading] = useState<boolean>(false);
    const [jsonError, setJsonError] = useState<string | null>(null);
    const [isJsonCopied, setIsJsonCopied] = useState<boolean>(false);


    // Load history from localStorage on initial render
    useEffect(() => {
        try {
            const storedVideoPromptHistory = localStorage.getItem(VIDEO_PROMPT_HISTORY_KEY);
            if (storedVideoPromptHistory) {
                setVideoPromptHistory(JSON.parse(storedVideoPromptHistory));
            }
        } catch (error) {
            console.error("Failed to load history from localStorage:", error);
        }
    }, []);
    
    const saveVideoPromptHistory = useCallback((sourceImage: string, prompt: string) => {
        setVideoPromptHistory(prevHistory => {
            const newItem: VideoPromptHistoryItem = {
                id: `vidprompt-${Date.now()}`,
                timestamp: Date.now(),
                sourceImage,
                prompt,
            };
            const updatedHistory = [newItem, ...prevHistory];
            try {
                const limitedHistory = updatedHistory.slice(0, 50);
                localStorage.setItem(VIDEO_PROMPT_HISTORY_KEY, JSON.stringify(limitedHistory));
                return limitedHistory;
            } catch (error) {
                console.error("Failed to save video prompt history to localStorage:", error);
                return updatedHistory;
            }
        });
    }, []);

    const handleDeleteVideoPromptHistoryItem = (idToDelete: string) => {
        setVideoPromptHistory(prevHistory => {
            const updatedHistory = prevHistory.filter(item => item.id !== idToDelete);
            try {
                localStorage.setItem(VIDEO_PROMPT_HISTORY_KEY, JSON.stringify(updatedHistory));
            } catch (error) {
                console.error("Failed to update video prompt history in localStorage:", error);
            }
            return updatedHistory;
        });
    };

    const triggerGeneration = useCallback(async (
        genPrompt: string,
        genReferenceImage: ImageFile | null
    ) => {
        if (!genPrompt.trim()) {
            setModelError('Please enter a prompt.');
            return;
        }
        setIsModelLoading(true);
        setModelError(null);
        setGeneratedImages([]);
        const genNumImages = 4;

        try {
            await generateImages(
                genPrompt,
                genNumImages,
                (newImage) => {
                    setGeneratedImages(prevImages => [...prevImages, newImage]);
                },
                genReferenceImage
            );

        } catch (err) {
            setModelError(err instanceof Error ? err.message : 'An unexpected error occurred.');
        } finally {
            setIsModelLoading(false);
        }
    }, []);

    const handleGenerateClick = useCallback(() => {
        triggerGeneration(prompt, referenceImage);
    }, [prompt, referenceImage, triggerGeneration]);


    const handleDownload = useCallback((imageUrl: string) => {
        const link = document.createElement('a');
        link.href = imageUrl;
        link.download = `generated-image-${Date.now()}.jpeg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }, []);

    const getGridCols = () => generatedImages.length > 1 ? 'grid-cols-2' : 'grid-cols-1';

    // --- File Handling ---

    const fileToImageFile = (file: File): Promise<ImageFile> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
                const result = reader.result as string;
                const parts = result.split(',');
                if (parts.length !== 2) return reject(new Error("Invalid data URL"));
                const mimeType = parts[0].match(/:(.*?);/)?.[1];
                if (!mimeType) return reject(new Error("Could not determine mime type"));
                resolve({ data: parts[1], mimeType, previewUrl: result });
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    };
    
    const imageUrlToImageFile = (imageUrl: string): ImageFile | null => {
        const parts = imageUrl.split(',');
        if (parts.length !== 2) {
            return null;
        }
        const mimeType = parts[0].match(/:(.*?);/)?.[1];
        if (!mimeType) {
            return null;
        }
        const base64Data = parts[1];

        return {
            data: base64Data,
            mimeType: mimeType,
            previewUrl: imageUrl
        };
    }

    const handleReferenceImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            try {
                setReferenceImage(await fileToImageFile(file));
            } catch (error) {
                setModelError('Failed to load reference image.');
            }
        }
    };

    const handleUseImageForPose = useCallback((imageUrl: string | null) => {
        if (!imageUrl) return;
        const imageFile = imageUrlToImageFile(imageUrl);
        if (imageFile) {
            setPoseImage(imageFile);
            setModelError(null);
            setActiveTab('pose');
        } else {
            setModelError("Failed to process image for Pose.");
        }
    }, []);
    
    const handleUseTryOnImageForPose = useCallback((imageUrl: string | null) => {
        if (!imageUrl) return;
        const imageFile = imageUrlToImageFile(imageUrl);
        if (imageFile) {
            setPoseImage(imageFile);
            setTryOnError(null);
            setActiveTab('pose');
        } else {
            setTryOnError("Failed to process image to use for Pose.");
        }
    }, []);

    // --- Pose Feature Handlers ---

    const handlePoseImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            try { setPoseImage(await fileToImageFile(file)); } catch (error) { setPoseError('Failed to load image.'); }
        }
    };
    
    const handlePoseCustomBackgroundImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            try {
                setCustomBackgroundImage(await fileToImageFile(file));
                setPoseError(null);
            } catch (error) {
                setPoseError('Failed to load background image.');
            }
        }
    };

    const handleGeneratePose = useCallback(async () => {
        if (!poseImage) {
            setPoseError('Please provide an image.');
            return;
        }

        let backgroundConfig: PoseBackgroundConfig;

        if (poseBackgroundType === 'bawaan') {
            backgroundConfig = { type: 'original' };
        } else { // 'custom'
            if (customBackgroundSource === 'prompt') {
                if (!customBackgroundPrompt.trim()) {
                    setPoseError('Please enter a custom background prompt.');
                    return;
                }
                backgroundConfig = { type: 'customText', prompt: customBackgroundPrompt };
            } else { // 'image'
                if (!customBackgroundImage) {
                    setPoseError('Please upload a custom background image.');
                    return;
                }
                backgroundConfig = { type: 'customImage', image: customBackgroundImage };
            }
        }

        setIsPoseLoading(true);
        setPoseError(null);
        setPoseResults([]);
        try {
            const finalPoseCategory = poseType === 'fashion' ? poseCategory : 'tool';
            const results = await generatePoseImages(poseImage, backgroundConfig, finalPoseCategory);
            setPoseResults(results);
        } catch (err) {
            setPoseError(err instanceof Error ? err.message : 'An unexpected error occurred.');
        } finally {
            setIsPoseLoading(false);
        }
    }, [poseImage, poseBackgroundType, customBackgroundSource, customBackgroundPrompt, customBackgroundImage, poseCategory, poseType]);
    
    const handleGenerateVideoPrompt = useCallback(async (imageUrl: string) => {
        setPromptLoading(true);
        setPromptError(null);
        setGeneratedVideoPrompt(null);
        setIsPromptModalOpen(true);

        const imageFile = imageUrlToImageFile(imageUrl);
        if (!imageFile) {
            setPromptError("Failed to process image for prompt generation.");
            setPromptLoading(false);
            return;
        }

        try {
            const prompt = await generateVideoPromptFromImage(imageFile as ImageData);
            setGeneratedVideoPrompt(prompt);
            saveVideoPromptHistory(imageUrl, prompt);
        } catch (err) {
            setPromptError(err instanceof Error ? err.message : 'An unexpected error occurred.');
        } finally {
            setPromptLoading(false);
        }
    }, [saveVideoPromptHistory]);

    // --- Custom Feature Handlers ---

    const handleCustomModelImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            try {
                setCustomModelImage(await fileToImageFile(file));
                setCustomError(null);
            } catch (error) {
                setCustomError('Failed to load image.');
            }
        }
    };

    const handleGenerateCustomPose = useCallback(async () => {
        if (!customModelImage) {
            setCustomError('Please upload a model image.');
            return;
        }
        if (!customPosePrompt.trim()) {
            setCustomError('Please enter a pose prompt.');
            return;
        }

        setIsCustomLoading(true);
        setCustomError(null);
        setCustomResults([]);

        try {
            await generateCustomPoseImages(
                customModelImage,
                customPosePrompt,
                (newImage) => {
                    setCustomResults(prev => [...prev, newImage]);
                }
            );
        } catch (err) {
            setCustomError(err instanceof Error ? err.message : 'An unexpected error occurred.');
        } finally {
            setIsCustomLoading(false);
        }
    }, [customModelImage, customPosePrompt]);

    // --- Try On Feature Handlers ---
    const handleTryOnProductImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            try {
                setTryOnProductImage(await fileToImageFile(file));
                setTryOnError(null);
            } catch (error) {
                setTryOnError('Failed to load product image.');
            }
        }
    };
    
    const handleTryOnModelImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            try {
                setTryOnModelImage(await fileToImageFile(file));
                setTryOnError(null);
            } catch (error) {
                setTryOnError('Failed to load model image.');
            }
        }
    };
    
    const handleGenerateDescription = useCallback(async () => {
        if (!tryOnProductImage) {
            setTryOnError('Please upload a product image first.');
            return;
        }
        setIsDescriptionLoading(true);
        setTryOnError(null);
        try {
            const description = await generateProductDescription(tryOnProductImage);
            setProductDescription(description);
        } catch (err) {
            setTryOnError(err instanceof Error ? err.message : 'Failed to generate description.');
        } finally {
            setIsDescriptionLoading(false);
        }
    }, [tryOnProductImage]);

    const handleGenerateTryOn = useCallback(async () => {
        if (!tryOnProductImage || !productDescription.trim()) {
            setTryOnError('Please provide a product image and a product description.');
            return;
        }
        
        if (!tryOnModelImage) {
            setTryOnError('Please upload a model image.');
            return;
        }

        setIsTryOnLoading(true);
        setTryOnError(null);
        setTryOnResults(null);

        try {
            const result = await generateTryOnImages(tryOnProductImage, productDescription, tryOnModelImage, tryOnCategory);
            setTryOnResults(result);
        } catch (err) {
            setTryOnError(err instanceof Error ? err.message : 'An unexpected error occurred during try-on generation.');
        } finally {
            setIsTryOnLoading(false);
        }
    }, [tryOnProductImage, productDescription, tryOnModelImage, tryOnCategory]);

    // --- JSON Feature Handlers ---
    const handleJsonImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            try {
                setJsonImage(await fileToImageFile(file));
                setJsonError(null);
            } catch (error) {
                setJsonError('Failed to load image.');
            }
        }
    };

    const handleGenerateJson = useCallback(async () => {
        if (!jsonImage) {
            setJsonError('Please upload an image.');
            return;
        }

        setIsJsonLoading(true);
        setJsonError(null);
        setGeneratedJson(null);

        try {
            const result = await generateVeoJson(jsonImage, jsonAction, jsonDialogue);
            setGeneratedJson(result);
        } catch (err) {
            setJsonError(err instanceof Error ? err.message : 'An unexpected error occurred during JSON generation.');
        } finally {
            setIsJsonLoading(false);
        }
    }, [jsonImage, jsonAction, jsonDialogue]);

    const handleCopyJson = useCallback(() => {
        if (generatedJson) {
            navigator.clipboard.writeText(generatedJson);
            setIsJsonCopied(true);
            setTimeout(() => setIsJsonCopied(false), 2000);
        }
    }, [generatedJson]);


    const getSegmentedButtonClasses = (isActive: boolean) => {
        const base = 'px-4 py-2 text-sm font-semibold rounded-md focus:outline-none transition-all duration-200 flex-1';
        return isActive 
            ? `${base} bg-teal-500 text-white shadow-md transform scale-105` 
            : `${base} bg-white text-gray-600 hover:bg-gray-100 border border-dashed border-gray-400`;
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center p-4 sm:p-6 lg:p-8">
            <div className="w-full max-w-5xl mx-auto flex flex-col flex-grow">
                <Header 
                    activeTab={activeTab} 
                    setActiveTab={setActiveTab} 
                    onInfoClick={() => setIsInfoModalOpen(true)}
                    onVideoPromptHistoryClick={() => setIsVideoPromptHistoryModalOpen(true)}
                />

                <main className="flex-grow">
                    {activeTab === 'model' && (
                         <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <div className="flex flex-col space-y-6 lg:sticky lg:top-8 self-start">
                                <TextAreaInput label="Prompt" value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Describe the image you want to create" />
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-800 mb-2">Image Reference (Optional)</label>
                                    <div className="relative w-full h-48 border border-dashed border-gray-400 rounded-lg flex items-center justify-center hover:bg-gray-100 transition-colors">
                                        <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleReferenceImageUpload} accept="image/*" aria-label="Upload reference image" />
                                        {referenceImage ? (
                                            <>
                                                <img src={referenceImage.previewUrl} alt="Reference preview" className="object-contain w-full h-full rounded-lg p-1" />
                                                <button onClick={() => setReferenceImage(null)} className="absolute top-2 right-2 h-7 w-7 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black transition-opacity" aria-label="Remove reference image" title="Remove">
                                                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                                </button>
                                            </>
                                        ) : <span className="text-gray-400">+ Add Image</span>}
                                    </div>
                                </div>
                                
                                <button onClick={handleGenerateClick} disabled={isModelLoading} className="w-full bg-teal-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-teal-600 disabled:bg-teal-300 disabled:cursor-not-allowed transition-colors duration-300">
                                    {isModelLoading ? 'Generating...' : 'Generate'}
                                </button>
                                {modelError && <p className="text-red-500 text-sm mt-2">{modelError}</p>}
                            </div>
                            <div className="flex flex-col min-w-0">
                                <h2 className="block text-sm font-medium text-gray-800 mb-2">Result</h2>
                                <div className="w-full h-full bg-white border border-dashed border-gray-400 rounded-lg flex items-center justify-center p-4 overflow-y-auto min-h-[400px]">
                                    {isModelLoading && generatedImages.length === 0 ? <LoadingSpinner message="Generating images..." /> : generatedImages.length > 0 ? (
                                        <div className={`grid ${getGridCols()} gap-4 max-w-md mx-auto content-start`}>
                                            {generatedImages.map((src, index) => (
                                                <div key={index} className="relative group aspect-[9/16]">
                                                    <img src={src} alt={`Generated image ${index + 1}`} className="object-cover w-full h-full rounded-md"/>
                                                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-60 transition-opacity duration-300 flex items-center justify-center rounded-md">
                                                        <div className="flex space-x-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                                            <button onClick={() => handleDownload(src)} className="p-3 bg-white/90 rounded-full text-gray-800 hover:bg-white shadow-md transition-transform transform hover:scale-110" aria-label="Download image" title="Download image"><DownloadIcon className="h-5 w-5" /></button>
                                                            <button onClick={() => setViewingImage(src)} className="p-3 bg-white/90 rounded-full text-gray-800 hover:bg-white shadow-md transition-transform transform hover:scale-110" aria-label="View image in full screen" title="View image"><ViewIcon className="h-5 w-5" /></button>
                                                            <button onClick={() => handleUseImageForPose(src)} className="p-3 bg-white/90 rounded-full text-gray-800 hover:bg-white shadow-md transition-transform transform hover:scale-110" aria-label="Use image for Pose" title="Use for Pose"><PoseIcon className="h-5 w-5" /></button>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                            {isModelLoading && (
                                                <div className="flex items-center justify-center aspect-[9/16]">
                                                    <LoadingSpinner />
                                                </div>
                                            )}
                                        </div>
                                    ) : <p className="text-gray-400">Preview</p>}
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'pose' && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <div className="flex flex-col space-y-6 lg:sticky lg:top-8 self-start">
                                <div>
                                    <label className="block text-sm font-medium text-gray-800 mb-2">Model</label>
                                    <div className="relative w-full h-64 border border-dashed border-gray-400 rounded-lg flex items-center justify-center hover:bg-gray-100 transition-colors">
                                        <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handlePoseImageUpload} accept="image/*" aria-label="Upload image for pose generation" />
                                        {poseImage ? <img src={poseImage.previewUrl} alt="Pose source preview" className="object-contain w-full h-full rounded-lg p-1" /> : <span className="text-gray-400">Add Image</span>}
                                    </div>
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-800 mb-2">Jenis Pose</label>
                                    <div className="flex space-x-2 p-1 bg-gray-200/70 rounded-lg">
                                        <button onClick={() => setPoseType('fashion')} className={getSegmentedButtonClasses(poseType === 'fashion')}>
                                            Fashion
                                        </button>
                                        <button onClick={() => setPoseType('non-fashion')} className={getSegmentedButtonClasses(poseType === 'non-fashion')}>
                                            Non Fashion
                                        </button>
                                    </div>
                                </div>

                                {poseType === 'fashion' && (
                                    <div className="animate-fadeIn">
                                        <style>{`@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } } .animate-fadeIn { animation: fadeIn 0.3s ease-out; }`}</style>
                                        <label className="block text-sm font-medium text-gray-800 mb-2">Kategori</label>
                                        <div className="flex space-x-2 p-1 bg-gray-200/70 rounded-lg">
                                            <button onClick={() => setPoseCategory('kepala')} className={getSegmentedButtonClasses(poseCategory === 'kepala')}>
                                                Kepala
                                            </button>
                                            <button onClick={() => setPoseCategory('badan')} className={getSegmentedButtonClasses(poseCategory === 'badan')}>
                                                Badan
                                            </button>
                                            <button onClick={() => setPoseCategory('tangan')} className={getSegmentedButtonClasses(poseCategory === 'tangan')}>
                                                Tangan
                                            </button>
                                            <button onClick={() => setPoseCategory('kaki')} className={getSegmentedButtonClasses(poseCategory === 'kaki')}>
                                                Kaki
                                            </button>
                                        </div>
                                    </div>
                                )}

                                <div>
                                    <label className="block text-sm font-medium text-gray-800 mb-2">Background</label>
                                    <div className="flex space-x-2 p-1 bg-gray-200/70 rounded-lg">
                                        <button onClick={() => setPoseBackgroundType('bawaan')} className={getSegmentedButtonClasses(poseBackgroundType === 'bawaan')}>
                                            Bawaan
                                        </button>
                                        <button onClick={() => setPoseBackgroundType('custom')} className={getSegmentedButtonClasses(poseBackgroundType === 'custom')}>
                                            Custom
                                        </button>
                                    </div>
                                </div>

                                {poseBackgroundType === 'custom' && (
                                    <div className="p-4 border border-dashed border-gray-300 rounded-lg space-y-4 bg-white/50 animate-fadeIn">
                                        <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } } .animate-fadeIn { animation: fadeIn 0.3s ease-out; }`}</style>
                                        <div className="flex space-x-2 p-1 bg-gray-200/70 rounded-lg">
                                            <button onClick={() => setCustomBackgroundSource('prompt')} className={getSegmentedButtonClasses(customBackgroundSource === 'prompt')}>
                                                Text Prompt
                                            </button>
                                            <button onClick={() => setCustomBackgroundSource('image')} className={getSegmentedButtonClasses(customBackgroundSource === 'image')}>
                                                Image Reference
                                            </button>
                                        </div>

                                        {customBackgroundSource === 'prompt' ? (
                                            <TextAreaInput
                                                label="Custom Background Description"
                                                value={customBackgroundPrompt}
                                                onChange={(e) => setCustomBackgroundPrompt(e.target.value)}
                                                placeholder="e.g., a futuristic cityscape, a serene forest"
                                            />
                                        ) : (
                                            <div>
                                                <label className="block text-sm font-medium text-gray-800 mb-2">Background Image</label>
                                                <div className="relative w-full h-48 border border-dashed border-gray-400 rounded-lg flex items-center justify-center hover:bg-gray-100 transition-colors">
                                                    <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handlePoseCustomBackgroundImageUpload} accept="image/*" aria-label="Upload custom background image" />
                                                    {customBackgroundImage ? (
                                                        <>
                                                            <img src={customBackgroundImage.previewUrl} alt="Custom background preview" className="object-contain w-full h-full rounded-lg p-1" />
                                                            <button onClick={() => setCustomBackgroundImage(null)} className="absolute top-2 right-2 h-7 w-7 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black transition-opacity" aria-label="Remove background image" title="Remove">
                                                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                                            </button>
                                                        </>
                                                    ) : <span className="text-gray-400">+ Add Image</span>}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}


                                <button onClick={handleGeneratePose} disabled={isPoseLoading} className="w-full bg-teal-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-teal-600 disabled:bg-teal-300 disabled:cursor-not-allowed transition-colors duration-300">
                                    {isPoseLoading ? 'Generating...' : 'Generate'}
                                </button>
                                {poseError && <p className="text-red-500 text-sm mt-2">{poseError}</p>}
                            </div>

                            <div className="flex flex-col min-w-0">
                                <h2 className="block text-sm font-medium text-gray-800 mb-2">Result</h2>
                                <div className="w-full h-full bg-white border border-dashed border-gray-400 rounded-lg flex items-center justify-center p-4 min-h-[400px] lg:min-h-full">
                                {isPoseLoading ? <LoadingSpinner /> : poseResults.length > 0 ? (
                                    <div className="grid grid-cols-2 gap-4 max-w-md mx-auto content-start">
                                        {poseResults.map((src, index) => (
                                             <div key={index} className="relative group aspect-[9/16]">
                                                <img src={src} alt={`Pose result ${index + 1}`} className="object-cover w-full h-full rounded-md"/>
                                                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-60 transition-opacity duration-300 flex items-center justify-center rounded-md">
                                                    <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                                        <button onClick={() => handleDownload(src)} className="p-3 bg-white/90 rounded-full text-gray-800 hover:bg-white shadow-md transition-transform transform hover:scale-110" aria-label="Download image" title="Download"><DownloadIcon className="h-5 w-5" /></button>
                                                        <button onClick={() => setViewingImage(src)} className="p-3 bg-white/90 rounded-full text-gray-800 hover:bg-white shadow-md transition-transform transform hover:scale-110" aria-label="View image" title="View"><ViewIcon className="h-5 w-5" /></button>
                                                        <button onClick={() => handleGenerateVideoPrompt(src)} className="p-3 bg-white/90 rounded-full text-gray-800 hover:bg-white shadow-md transition-transform transform hover:scale-110" aria-label="Generate video prompt" title="Generate VEO Prompt"><ToolsIcon className="h-5 w-5" /></button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : <p className="text-gray-400">Result</p>}
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'custom' && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <div className="flex flex-col space-y-6 lg:sticky lg:top-8 self-start">
                                <div>
                                    <label className="block text-sm font-medium text-gray-800 mb-2">Model Image</label>
                                    <div className="relative w-full h-64 border border-dashed border-gray-400 rounded-lg flex items-center justify-center hover:bg-gray-100 transition-colors">
                                        <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleCustomModelImageUpload} accept="image/*" aria-label="Upload model image" />
                                        {customModelImage ? (
                                            <>
                                                <img src={customModelImage.previewUrl} alt="Custom model preview" className="object-contain w-full h-full rounded-lg p-1" />
                                                <button onClick={() => setCustomModelImage(null)} className="absolute top-2 right-2 h-7 w-7 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black transition-opacity" aria-label="Remove model image" title="Remove">
                                                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                                </button>
                                            </>
                                        ) : <span className="text-gray-400">+ Add Image</span>}
                                    </div>
                                </div>

                                <TextAreaInput
                                    label="Pose Prompt"
                                    value={customPosePrompt}
                                    onChange={(e) => setCustomPosePrompt(e.target.value)}
                                    placeholder="e.g., dancing in the rain, sitting on a park bench"
                                />

                                <button onClick={handleGenerateCustomPose} disabled={isCustomLoading} className="w-full bg-teal-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-teal-600 disabled:bg-teal-300 disabled:cursor-not-allowed transition-colors duration-300">
                                    {isCustomLoading ? 'Generating...' : 'Generate'}
                                </button>
                                {customError && <p className="text-red-500 text-sm mt-2">{customError}</p>}
                            </div>

                            <div className="flex flex-col min-w-0">
                                <h2 className="block text-sm font-medium text-gray-800 mb-2">Result</h2>
                                <div className="w-full h-full bg-white border border-dashed border-gray-400 rounded-lg flex items-center justify-center p-4 min-h-[400px] lg:min-h-full">
                                {isCustomLoading && customResults.length === 0 ? <LoadingSpinner /> : customResults.length > 0 ? (
                                    <div className="grid grid-cols-1 gap-4 max-w-md mx-auto content-start">
                                        {customResults.map((src, index) => (
                                             <div key={index} className="relative group aspect-[9/16]">
                                                <img src={src} alt={`Custom pose result ${index + 1}`} className="object-cover w-full h-full rounded-md"/>
                                                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-60 transition-opacity duration-300 flex items-center justify-center rounded-md">
                                                    <div className="flex space-x-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                                        <button onClick={() => handleDownload(src)} className="p-3 bg-white/90 rounded-full text-gray-800 hover:bg-white shadow-md transition-transform transform hover:scale-110" aria-label="Download image" title="Download"><DownloadIcon className="h-5 w-5" /></button>
                                                        <button onClick={() => setViewingImage(src)} className="p-3 bg-white/90 rounded-full text-gray-800 hover:bg-white shadow-md transition-transform transform hover:scale-110" aria-label="View image" title="View"><ViewIcon className="h-5 w-5" /></button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : <p className="text-gray-400">Result</p>}
                                </div>
                            </div>
                        </div>
                    )}
                    
                    {activeTab === 'tryon' && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <div className="flex flex-col space-y-6 lg:sticky lg:top-8 self-start">
                                <div>
                                    <label className="block text-sm font-medium text-gray-800 mb-2">1. Product Image</label>
                                    <div className="relative w-full h-48 border border-dashed border-gray-400 rounded-lg flex items-center justify-center hover:bg-gray-100 transition-colors">
                                        <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleTryOnProductImageUpload} accept="image/*" aria-label="Upload product image" />
                                        {tryOnProductImage ? (
                                            <>
                                                <img src={tryOnProductImage.previewUrl} alt="Product preview" className="object-contain w-full h-full rounded-lg p-1" />
                                                <button onClick={() => setTryOnProductImage(null)} className="absolute top-2 right-2 h-7 w-7 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black transition-opacity" aria-label="Remove product image" title="Remove">
                                                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                                </button>
                                            </>
                                        ) : <span className="text-gray-400">+ Add Product Image</span>}
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <label className="block text-sm font-medium text-gray-800">2. Product Description</label>
                                    <button onClick={handleGenerateDescription} disabled={!tryOnProductImage || isDescriptionLoading} className="w-full bg-gray-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-gray-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-300">
                                        {isDescriptionLoading ? 'Generating...' : 'Generate Description'}
                                    </button>
                                    <TextAreaInput label="" value={productDescription} onChange={(e) => setProductDescription(e.target.value)} placeholder="Click the button above to generate a description, or write your own." />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-800 mb-2">3. Model Image</label>
                                    <div className="relative w-full h-48 border border-dashed border-gray-400 rounded-lg flex items-center justify-center hover:bg-gray-100 transition-colors">
                                        <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleTryOnModelImageUpload} accept="image/*" aria-label="Upload model image" />
                                        {tryOnModelImage ? (
                                            <>
                                                <img src={tryOnModelImage.previewUrl} alt="Model preview" className="object-contain w-full h-full rounded-lg p-1" />
                                                <button onClick={() => setTryOnModelImage(null)} className="absolute top-2 right-2 h-7 w-7 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black transition-opacity" aria-label="Remove model image" title="Remove">
                                                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                                </button>
                                            </>
                                        ) : <span className="text-gray-400">+ Add Model Image</span>}
                                    </div>
                                </div>

                                <SelectInput
                                    label="4. Keterangan"
                                    value={tryOnCategory}
                                    onChange={(e) => setTryOnCategory(e.target.value as 'mengenakan' | 'menggunakan' | 'memegang')}
                                    options={[
                                        { value: 'mengenakan', label: 'Mengenakan' },
                                        { value: 'menggunakan', label: 'Menggunakan' },
                                        { value: 'memegang', label: 'Memegang' },
                                    ]}
                                />
                                
                                <button onClick={handleGenerateTryOn} disabled={isTryOnLoading || !tryOnProductImage || !productDescription.trim() || !tryOnModelImage} className="w-full bg-teal-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-teal-600 disabled:bg-teal-300 disabled:cursor-not-allowed transition-colors duration-300">
                                    {isTryOnLoading ? 'Generating...' : 'Generate'}
                                </button>
                                {tryOnError && <p className="text-red-500 text-sm mt-2">{tryOnError}</p>}
                            </div>

                             <div className="flex flex-col min-w-0">
                                <h2 className="block text-sm font-medium text-gray-800 mb-2">Result</h2>
                                <div className="w-full h-full bg-white border border-dashed border-gray-400 rounded-lg flex items-center justify-center p-4 min-h-[400px] lg:min-h-full">
                                {isTryOnLoading ? <LoadingSpinner /> : tryOnResults ? (
                                    <div className="max-w-md mx-auto content-start">
                                        <div className="relative group aspect-[9/16]">
                                            <img src={tryOnResults} alt="Try on result" className="object-cover w-full h-full rounded-md"/>
                                            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-60 transition-opacity duration-300 flex items-center justify-center rounded-md">
                                                <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                                    <button onClick={() => handleDownload(tryOnResults)} className="p-3 bg-white/90 rounded-full text-gray-800 hover:bg-white shadow-md transition-transform transform hover:scale-110" aria-label="Download image" title="Download"><DownloadIcon className="h-5 w-5" /></button>
                                                    <button onClick={() => setViewingImage(tryOnResults)} className="p-3 bg-white/90 rounded-full text-gray-800 hover:bg-white shadow-md transition-transform transform hover:scale-110" aria-label="View image" title="View"><ViewIcon className="h-5 w-5" /></button>
                                                    <button onClick={() => handleUseTryOnImageForPose(tryOnResults)} className="p-3 bg-white/90 rounded-full text-gray-800 hover:bg-white shadow-md transition-transform transform hover:scale-110" aria-label="Use for Pose" title="Use for Pose"><PoseIcon className="h-5 w-5" /></button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ) : <p className="text-gray-400">Result</p>}
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'json' && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <div className="flex flex-col space-y-6 lg:sticky lg:top-8 self-start">
                                <div>
                                    <label className="block text-sm font-medium text-gray-800 mb-2">Image</label>
                                    <div className="relative w-full h-64 border border-dashed border-gray-400 rounded-lg flex items-center justify-center hover:bg-gray-100 transition-colors">
                                        <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleJsonImageUpload} accept="image/*" aria-label="Upload image for JSON generation" />
                                        {jsonImage ? (
                                            <>
                                                <img src={jsonImage.previewUrl} alt="JSON source preview" className="object-contain w-full h-full rounded-lg p-1" />
                                                <button onClick={() => setJsonImage(null)} className="absolute top-2 right-2 h-7 w-7 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black transition-opacity" aria-label="Remove image" title="Remove">
                                                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                                </button>
                                            </>
                                        ) : <span className="text-gray-400">+ Add Image</span>}
                                    </div>
                                </div>

                                <SelectInput
                                    label="Character Action"
                                    value={jsonAction}
                                    onChange={(e) => setJsonAction(e.target.value)}
                                    options={[
                                        { value: 'Berjalan perlahan', label: 'Berjalan perlahan' },
                                        { value: 'Berbicara ke kamera', label: 'Berbicara ke kamera' },
                                        { value: 'Melambaikan tangan', label: 'Melambaikan tangan' },
                                        { value: 'Pose diam (Idle)', label: 'Pose diam (Idle)' },
                                        { value: 'Menari', label: 'Menari' },
                                    ]}
                                />

                                <TextAreaInput
                                    label="Character Dialogue (Optional)"
                                    value={jsonDialogue}
                                    onChange={(e) => setJsonDialogue(e.target.value)}
                                    placeholder="Enter dialogue for lip-sync..."
                                />

                                <button onClick={handleGenerateJson} disabled={isJsonLoading || !jsonImage} className="w-full bg-teal-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-teal-600 disabled:bg-teal-300 disabled:cursor-not-allowed transition-colors duration-300">
                                    {isJsonLoading ? 'Generating...' : 'Generate JSON'}
                                </button>
                                {jsonError && <p className="text-red-500 text-sm mt-2">{jsonError}</p>}
                            </div>

                            <div className="flex flex-col min-w-0">
                                <div className="flex justify-between items-center mb-2">
                                    <h2 className="block text-sm font-medium text-gray-800">VEO 3 JSON Result</h2>
                                    {generatedJson && (
                                        <button 
                                            onClick={handleCopyJson}
                                            className="bg-gray-200 text-gray-700 text-sm font-semibold py-1 px-3 rounded-md hover:bg-gray-300 transition-colors"
                                        >
                                            {isJsonCopied ? 'Copied!' : 'Copy'}
                                        </button>
                                    )}
                                </div>
                                <div className="w-full h-full bg-white border border-dashed border-gray-400 rounded-lg flex items-center justify-center p-1 min-h-[400px] lg:min-h-full">
                                    {isJsonLoading ? <LoadingSpinner message="Generating JSON..." /> : generatedJson ? (
                                        <textarea
                                            readOnly
                                            value={generatedJson}
                                            className="w-full h-full p-3 bg-gray-50 border-0 rounded-md resize-none font-mono text-xs focus:outline-none"
                                            aria-label="Generated VEO JSON"
                                        />
                                    ) : <p className="text-gray-400">Result</p>}
                                </div>
                            </div>
                        </div>
                    )}
                </main>
                <Footer />
            </div>

            <InfoModal isOpen={isInfoModalOpen} onClose={() => setIsInfoModalOpen(false)} />
            
            <VideoPromptHistoryModal
                isOpen={isVideoPromptHistoryModalOpen}
                onClose={() => setIsVideoPromptHistoryModalOpen(false)}
                history={videoPromptHistory}
                onDelete={handleDeleteVideoPromptHistoryItem}
            />

            {viewingImage && (
                <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4 animate-fadeIn" onClick={() => setViewingImage(null)} role="dialog" aria-modal="true" aria-labelledby="image-modal-title">
                    <style>{`@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } } .animate-fadeIn { animation: fadeIn 0.3s ease-out; }`}</style>
                    <div className="relative max-w-4xl max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
                        <h2 id="image-modal-title" className="sr-only">Viewing Generated Image</h2>
                        <img src={viewingImage} alt="Enlarged view of generated image" className="object-contain w-auto h-auto max-w-full max-h-[90vh] rounded-lg shadow-2xl"/>
                        <button onClick={() => setViewingImage(null)} className="absolute -top-3 -right-3 h-8 w-8 bg-white rounded-full flex items-center justify-center text-gray-800 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-white transition-transform transform hover:scale-110" aria-label="Close image viewer" title="Close">
                            <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                    </div>
                </div>
            )}
            
            <PromptModal 
                isOpen={isPromptModalOpen}
                onClose={() => setIsPromptModalOpen(false)}
                promptText={generatedVideoPrompt}
                isLoading={promptLoading}
                error={promptError}
            />
        </div>
    );
};

export default App;