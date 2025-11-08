import { GoogleGenAI, Modality, Type } from "@google/genai";
import type { ImageFile } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateImages = async (
    prompt: string,
    numberOfImages: number,
    onImageGenerated: (image: string) => void,
    referenceImage: ImageFile | null
): Promise<void> => {
    try {
        if (referenceImage) {
            for (let i = 0; i < numberOfImages; i++) {
                const textPart = { text: prompt };
                const imagePart = { inlineData: { data: referenceImage.data, mimeType: referenceImage.mimeType } };

                const response = await ai.models.generateContent({
                    model: 'gemini-2.5-flash-image',
                    contents: {
                        parts: [imagePart, textPart],
                    },
                    config: {
                        responseModalities: [Modality.IMAGE, Modality.TEXT],
                    },
                });

                if (response.promptFeedback?.blockReason) {
                    throw new Error(`Request was blocked due to: ${response.promptFeedback.blockReason}`);
                }

                const candidate = response.candidates?.[0];
                if (!candidate?.content?.parts) {
                    throw new Error("Invalid response from the model. No content parts found.");
                }

                let imageFound = false;
                for (const part of candidate.content.parts) {
                    if (part.inlineData) {
                        const base64ImageBytes: string = part.inlineData.data;
                        const mimeType = part.inlineData.mimeType;
                        const imageUrl = `data:${mimeType};base64,${base64ImageBytes}`;
                        onImageGenerated(imageUrl);
                        imageFound = true;
                        break;
                    }
                }
                if (!imageFound) {
                    throw new Error("No image was generated in the response.");
                }

                if (i < numberOfImages - 1) {
                    await new Promise(resolve => setTimeout(resolve, 3000));
                }
            }
        } else {
            for (let i = 0; i < numberOfImages; i++) {
                const response = await ai.models.generateImages({
                    model: 'imagen-4.0-generate-001',
                    prompt: prompt,
                    config: {
                        numberOfImages: 1,
                        outputMimeType: 'image/jpeg',
                        aspectRatio: '9:16',
                    },
                });

                if (response.generatedImages && response.generatedImages.length > 0) {
                    const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
                    const imageUrl = `data:image/jpeg;base64,${base64ImageBytes}`;
                    onImageGenerated(imageUrl);
                }

                if (i < numberOfImages - 1) {
                    await new Promise(resolve => setTimeout(resolve, 3000));
                }
            }
        }
    } catch (error) {
        console.error("Error generating images:", error);
        if (error instanceof Error) {
            throw new Error(`Failed to generate images: ${error.message}`);
        }
        throw new Error("An unknown error occurred while generating images.");
    }
};

export interface ImageData {
    data: string;
    mimeType: string;
}

export type PoseBackgroundConfig =
    | { type: 'original' }
    | { type: 'customText', prompt: string }
    | { type: 'customImage', image: ImageData };


export const generatePoseImages = async (
    sourceImage: ImageData,
    backgroundConfig: PoseBackgroundConfig,
    poseCategory: 'kepala' | 'badan' | 'tangan' | 'kaki' | 'tool'
): Promise<string[]> => {
    let poses: string[];

    switch (poseCategory) {
        case 'tool':
            poses = [
                'A close-up shot of the product, highlighting its texture in great detail.',
                'A sophisticated lifestyle shot of the product placed in a high-end, minimalist environment. The composition is clean and follows the rule of thirds.',
                'A shot of the product in use, tailored to the product. The lighting is perfectly even and soft, achieving a sleek, professional, and modern commercial aesthetic.',
                'A carefully styled flat-lay from a top-down perspective. The product is the centerpiece, surrounded by high-end complementary props.'
            ];
            break;
        case 'kepala':
            poses = [
                'close-up portrait, facing forward.',
                'three-quarter profile view, slightly turned away from the camera.',
                'very close up photo from the side.',
                'top shot, showing off the product.'
            ];
            break;
        case 'tangan':
            poses = [
                'close-up showing product details.',
                'aerial shot focusing on the hand to highlight the product, with the hand resting on a neutral surface.',
                'a pose where the hand holds a small product close to the head, showing it off to the viewer.',
                'a graceful hand gesture, using the product.'
            ];
            break;
        case 'kaki':
            poses = [
                'a shot focused on the legs and feet while walking',
                'sitting on a bench with legs crossed, focusing on the feet and shoes.',
                'a low-angle shot showing a standing pose, emphasizing footwear.',
                'a dynamic pose such as stepping onto a sidewalk, with a close-up on the shoes.'
            ];
            break;
        case 'badan':
        default:
             poses = [
                'a with the camera angle taken from a high angle, directly overhead, with a 45 degree angle of view.',
                'very close portrait, facing the camera.',
                'forward walking pose, capturing natural movement.',
                'a three-quarter profile view with your head turned towards the camera.'
            ];
            break;
    }

    try {
        const imageGenerationPromises = poses.map(async (pose) => {
            const modelImagePart = { inlineData: { data: sourceImage.data, mimeType: sourceImage.mimeType } };
            const imageParts = [modelImagePart];
            let textPrompt = '';

            if (poseCategory === 'tool') {
                const baseInstruction = "You are an AI assistant for a professional product photographer specializing in elegant and cinematic commercial photography. Your job is to generate a professional product shot based on the provided image and instructions. The image should have a 9:16 aspect ratio and emphasize elements like dramatic lighting, soft focus, shallow depth of field, and sophisticated composition for a high-end commercial aesthetic.";

                switch (backgroundConfig.type) {
                    case 'original':
                        textPrompt = `${baseInstruction} Recreate the subject from the provided image in the following shot style: "${pose}". Maintain the original background.`;
                        break;
                    case 'customText':
                        textPrompt = `${baseInstruction} Recreate the subject from the provided image in the following shot style: "${pose}". The background MUST be: "${backgroundConfig.prompt}".`;
                        break;
                    case 'customImage':
                        textPrompt = `${baseInstruction} Recreate the subject from the first image in the following shot style: "${pose}". The background MUST be the one from the second image.`;
                        const backgroundImagePart = { inlineData: { data: backgroundConfig.image.data, mimeType: backgroundConfig.image.mimeType } };
                        imageParts.push(backgroundImagePart);
                        break;
                }
            } else {
                switch (backgroundConfig.type) {
                    case 'original':
                        textPrompt = `Generate a 9:16 aspect ratio image of the person from the provided image in ${pose}. Maintain the original person's appearance, clothing, and background.`;
                        break;
                    case 'customText':
                        textPrompt = `Generate a 9:16 aspect ratio image of the person from the provided image in ${pose} against a ${backgroundConfig.prompt} background. Maintain the original person's appearance and clothing.`;
                        break;
                    case 'customImage':
                        textPrompt = `Generate a 9:16 aspect ratio image of the person from the first image in ${pose}, placed against the background from the second image. Maintain the original person's appearance and clothing.`;
                        const backgroundImagePart = { inlineData: { data: backgroundConfig.image.data, mimeType: backgroundConfig.image.mimeType } };
                        imageParts.push(backgroundImagePart);
                        break;
                }
            }
            
            const textPart = { text: textPrompt };
            const finalParts = [...imageParts, textPart];

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash-image',
                contents: {
                    parts: finalParts,
                },
                config: {
                    responseModalities: [Modality.IMAGE, Modality.TEXT],
                },
            });

            if (response.promptFeedback?.blockReason) {
                throw new Error(`Request for pose "${pose}" was blocked: ${response.promptFeedback.blockReason}`);
            }

            const candidate = response.candidates?.[0];
            if (!candidate?.content?.parts) {
                 throw new Error(`Invalid response for pose "${pose}". No content parts found.`);
            }

            for (const part of candidate.content.parts) {
                if (part.inlineData) {
                    const base64ImageBytes: string = part.inlineData.data;
                    const mimeType = part.inlineData.mimeType;
                    return `data:${mimeType};base64,${base64ImageBytes}`;
                }
            }
            
            throw new Error(`No image generated for pose: ${pose}`);
        });

        const generatedImages = await Promise.all(imageGenerationPromises);
        
        return generatedImages.filter((img): img is string => !!img);

    } catch (error) {
        console.error("Error generating pose images:", error);
        if (error instanceof Error) {
            throw new Error(`Failed to generate images: ${error.message}`);
        }
        throw new Error("An unknown error occurred while generating the pose images.");
    }
};

export const generateCustomPoseImages = async (
    modelImage: ImageData,
    posePrompt: string,
    onImageGenerated: (image: string) => void
): Promise<void> => {
    const numberOfImages = 1;
    try {
        for (let i = 0; i < numberOfImages; i++) {
            const textPart = { text: `Generate a 9:16 aspect ratio photorealistic image of the person from the provided image in this pose/situation: ${posePrompt}. Maintain the original person's appearance, clothing, and the background from the original image. The background must remain consistent with the provided image.` };
            const imagePart = { inlineData: { data: modelImage.data, mimeType: modelImage.mimeType } };

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash-image',
                contents: {
                    parts: [imagePart, textPart],
                },
                config: {
                    responseModalities: [Modality.IMAGE, Modality.TEXT],
                },
            });

            if (response.promptFeedback?.blockReason) {
                throw new Error(`Request was blocked: ${response.promptFeedback.blockReason}`);
            }

            const candidate = response.candidates?.[0];
            if (!candidate?.content?.parts) {
                 throw new Error(`Invalid response for image ${i + 1}. No content parts found.`);
            }

            let imageFound = false;
            for (const part of candidate.content.parts) {
                if (part.inlineData) {
                    const base64ImageBytes: string = part.inlineData.data;
                    const mimeType = part.inlineData.mimeType;
                    const imageUrl = `data:${mimeType};base64,${base64ImageBytes}`;
                    onImageGenerated(imageUrl);
                    imageFound = true;
                    break; 
                }
            }
            if (!imageFound) {
                 throw new Error(`No image generated for iteration ${i + 1}.`);
            }
        }
    } catch (error) {
        console.error("Error generating custom pose images:", error);
        if (error instanceof Error) {
            throw new Error(`Failed to generate images: ${error.message}`);
        }
        throw new Error("An unknown error occurred while generating the custom pose images.");
    }
};

export const generateVideoPromptFromImage = async (image: ImageData): Promise<string> => {
    try {
        const imagePart = { inlineData: { data: image.data, mimeType: image.mimeType } };
        const textPart = { text: `Analyze this image of a person. Generate a concise and effective video generation prompt for a model like VEO. The prompt should describe motion control, actions, and camera movements to bring the static image to life as a short, dynamic clip. The output should be a single block of text, suitable for copying directly into a video generation tool. Describe the subject, their action, the camera shot, the environment, and suggest a cinematic style.` };

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, textPart] },
        });

        if (response.promptFeedback?.blockReason) {
            throw new Error(`Request was blocked due to: ${response.promptFeedback.blockReason}`);
        }

        const text = response.text;
        if (!text) {
            throw new Error("No text prompt was generated.");
        }
        return text.trim();

    } catch (error) {
        console.error("Error generating video prompt:", error);
        if (error instanceof Error) {
            throw new Error(`Failed to generate video prompt: ${error.message}`);
        }
        throw new Error("An unknown error occurred while generating the video prompt.");
    }
};

export const generateProductDescription = async (image: ImageData): Promise<string> => {
    try {
        const imagePart = { inlineData: { data: image.data, mimeType: image.mimeType } };
        const textPart = { text: `Analyze the product in this image. Provide a detailed description focusing on its type, key features, material, color, and style. This description will be used to guide an AI in a virtual try-on task. Be concise but comprehensive.` };

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, textPart] },
        });

        if (response.promptFeedback?.blockReason) {
            throw new Error(`Request was blocked: ${response.promptFeedback.blockReason}`);
        }

        const text = response.text;
        if (!text) {
            throw new Error("No description was generated.");
        }
        return text.trim();

    } catch (error) {
        console.error("Error generating product description:", error);
        if (error instanceof Error) {
            throw new Error(`Failed to generate description: ${error.message}`);
        }
        throw new Error("An unknown error occurred while generating the product description.");
    }
};

export const generateTryOnImages = async (
    productImage: ImageData,
    productDescription: string,
    modelImage: ImageData,
    category: 'mengenakan' | 'menggunakan' | 'memegang'
): Promise<string> => {
    try {
        const parts = [];
        
        const productPart = { inlineData: { data: productImage.data, mimeType: productImage.mimeType } };
        parts.push(productPart);
        
        const modelPart = { inlineData: { data: modelImage.data, mimeType: modelImage.mimeType } };
        parts.push(modelPart);
        
        let interactionDescription = '';
        switch (category) {
            case 'mengenakan':
                interactionDescription = 'wear the clothing in the first image (the product)';
                break;
            case 'menggunakan':
                interactionDescription = 'use the product from the first image';
                break;
            case 'memegang':
                interactionDescription = 'hold the product from the first image';
                break;
            default:
                interactionDescription = 'interact with the product from the first image';
        }

        const textPrompt = `Create a single photorealistic image with an aspect ratio of 9:16. The person in the second image (the model) should ${interactionDescription} naturally and realistically. Ensure there is no distortion in the model's face or body shape.

Product Description: "${productDescription}"

The final result should resemble a high-quality, natural photograph. Ensure the model's face and posture remain consistent with the original image. The product should be integrated realistically. The background should match the background in the model image.`;

        const textPart = { text: textPrompt };
        parts.push(textPart);

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: { parts: parts },
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });

        if (response.promptFeedback?.blockReason) {
            throw new Error(`Request was blocked: ${response.promptFeedback.blockReason}`);
        }

        const candidate = response.candidates?.[0];
        if (!candidate?.content?.parts) {
            throw new Error(`Invalid response from the model.`);
        }

        for (const part of candidate.content.parts) {
            if (part.inlineData) {
                const base64ImageBytes: string = part.inlineData.data;
                const mimeType = part.inlineData.mimeType;
                return `data:${mimeType};base64,${base64ImageBytes}`;
            }
        }
        
        throw new Error(`No image was generated.`);

    } catch (error) {
        console.error("Error generating try-on image:", error);
        if (error instanceof Error) {
            throw new Error(`Failed to generate try-on image: ${error.message}`);
        }
        throw new Error("An unknown error occurred while generating the try-on image.");
    }
};

export const generateVeoJson = async (
    image: ImageData,
    action: string,
    dialogue: string
): Promise<string> => {
    try {
        const imagePart = { inlineData: { data: image.data, mimeType: image.mimeType } };
        
        const dialogueInstructions = dialogue.trim() 
            ? `If dialogue is provided, include a "dialogue" object with the text. If no dialogue, this object should be null.\n\nDialogue to include: "${dialogue}"`
            : `A "dialogue" object, which should be null as no dialogue was provided.`;

        const promptText = `Analyze the character and background in the provided image. Based on this analysis, generate a JSON object for a VEO video generation prompt.

The JSON should contain:
1.  A "character_description" detailing the character's appearance (clothing, hair, etc.) and the background environment.
2.  An "action_description" describing the character performing the specified action: "${action}".
3.  A "camera_instruction" describing the camera movement (e.g., "slow zoom in", "static shot", "dolly shot").
4.  ${dialogueInstructions}`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: { parts: [imagePart, { text: promptText }] },
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        character_description: { type: Type.STRING, description: "Detailed description of the character's appearance, including clothing, hair style, and notable features, as well as the background environment." },
                        action_description: { type: Type.STRING, description: "Description of the character's specified action and movement." },
                        camera_instruction: { type: Type.STRING, description: "Instructions for camera movement, angle, and shot type (e.g., 'Medium shot, slow pan left')." },
                        dialogue: {
                            type: Type.OBJECT,
                            nullable: true,
                            properties: {
                                text: { type: Type.STRING, description: "The full dialogue text." },
                            }
                        }
                    },
                    required: ['character_description', 'action_description', 'camera_instruction', 'dialogue']
                }
            }
        });
        
        if (response.promptFeedback?.blockReason) {
            throw new Error(`Request was blocked due to: ${response.promptFeedback.blockReason}`);
        }

        const jsonText = response.text;
        if (!jsonText) {
            throw new Error("No JSON was generated.");
        }
        
        const parsedJson = JSON.parse(jsonText);
        return JSON.stringify(parsedJson, null, 2);

    } catch (error) {
        console.error("Error generating VEO JSON:", error);
        if (error instanceof Error) {
            throw new Error(`Failed to generate VEO JSON: ${error.message}`);
        }
        throw new Error("An unknown error occurred while generating the VEO JSON.");
    }
};