import { GoogleGenAI, Type } from "@google/genai";
import { TreeNode, RawTreeNode } from "../types";

const API_KEY = process.env.API_KEY;

let ai: GoogleGenAI | null = null;

if (!API_KEY) {
  console.error("API_KEY environment variable not set. The AI cloner service will not be available.");
} else {
  ai = new GoogleGenAI({ apiKey: API_KEY });
}

const fileSchema = {
  type: Type.OBJECT,
  properties: {
    type: { type: Type.STRING, enum: ['file'] },
    name: { type: Type.STRING },
    content: { type: Type.STRING },
  },
  required: ['type', 'name', 'content'],
};

// A recursive schema for folders
const folderSchema: any = {
    type: Type.OBJECT,
    properties: {
        type: { type: Type.STRING, enum: ['folder'] },
        name: { type: Type.STRING },
        children: {
            type: Type.ARRAY,
            items: {
                oneOf: [
                    fileSchema,
                    { $ref: '#/definitions/folder' },
                ],
            },
        },
    },
    required: ['type', 'name', 'children'],
};

const responseSchema = {
  type: Type.ARRAY,
  items: {
    oneOf: [
      fileSchema,
      folderSchema,
    ],
  },
  definitions: {
    folder: folderSchema,
  },
};

export async function cloneWebsite(url: string, userPrompt: string): Promise<RawTreeNode[]> {
  if (!ai) {
    throw new Error("AI Service is not initialized. Please make sure the API_KEY is set correctly.");
  }
  
  const model = "gemini-2.5-pro";

  const systemInstruction = `You are an expert full-stack web developer. Your task is to generate a complete file and folder structure for a website based on a URL and user instructions. The output must be a single JSON object representing the file tree.

  RULES:
  - The entire response MUST be a single, valid JSON object. Do not include any text or markdown formatting before or after the JSON.
  - Each node must have a "type" ('file' or 'folder'), and a "name".
  - 'file' nodes must have a "content" property with the file's code as a string.
  - 'folder' nodes must have a "children" property, which is an array of file or folder nodes.
  - Create a standard project structure, typically including 'index.html', 'style.css', and 'script.js'.
  - **CRITICAL**: For every visible HTML element in the 'index.html' file (like div, p, h1, button, img, etc.), you MUST add a 'data-source-line' attribute. The value of this attribute must be the exact line number where the element's opening tag starts in the generated file. Example: '<div data-source-line="12" class="container">'. This is essential for mapping the code to the live preview.
  - The 'index.html' should correctly link to the CSS and JS files.
  - The 'style.css' should contain all necessary styling. Use Tailwind CSS utility classes directly in the HTML instead of a separate CSS file if it's simpler for the requested clone.
  - Analyze the target URL to replicate its structure, layout, and functionality.
  - All code should be complete and functional.`;

  const fullPrompt = `Based on the website found at ${url}, and the user's request: "${userPrompt}", generate the complete file and folder structure as a JSON object. Remember to include the 'data-source-line' attribute on all HTML elements.`;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: fullPrompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    const text = response.text.trim();
    return JSON.parse(text);

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to generate website clone from AI. The model may have returned an invalid structure.");
  }
}

export async function writeBackend(existingFiles: TreeNode[], userPrompt: string): Promise<RawTreeNode[]> {
  if (!ai) {
    throw new Error("AI Service is not initialized. Please make sure the API_KEY is set correctly.");
  }
  
  const model = "gemini-2.5-pro";

  const systemInstruction = `You are an expert backend developer. Your task is to add a backend to an existing frontend project. You will be given the frontend's file structure and a user prompt describing the backend requirements.

  RULES:
  - You MUST only generate the NEW backend files and folders. Do NOT repeat the frontend files in your response.
  - Your entire response MUST be a single, valid JSON object representing the file tree of the NEW backend files. Do not include any text or markdown formatting before or after the JSON.
  - The JSON object must be an array of nodes (files or folders).
  - Each node must have a "type" ('file' or 'folder'), and a "name".
  - 'file' nodes must have a "content" property with the file's code as a string.
  - 'folder' nodes must have a "children" property, which is an array of file or folder nodes.
  - Create standard backend files like 'server.js', 'package.json', routes, controllers, database schemas (e.g., 'schema.sql'), or a 'Dockerfile' as requested.
  - Ensure the backend code is functional and compatible with the provided frontend structure.
  - If asked for a database, generate the schema file (e.g., SQL).
  - Generate a 'package.json' with appropriate dependencies (e.g., express, pg, cors).`;

  const stringifiedFileTree = JSON.stringify(existingFiles, (key, value) => {
    if (key === 'id') return undefined;
    return value;
  });

  let userInstruction: string;
  if (userPrompt.trim() === '') {
    userInstruction = "The user has not provided specific instructions. Please analyze the provided frontend code and generate a complete, suitable backend to make the frontend fully functional. This should include a server, API routes that the frontend appears to need, a database schema if data persistence is implied, and a complete package.json file.";
  } else {
    userInstruction = `Based on the user's request: "${userPrompt}", generate the necessary NEW backend files and folders.`;
  }

  const fullPrompt = `The user has an existing frontend project with this structure and content: ${stringifiedFileTree}.

  ${userInstruction}
  
  Generate the result as a JSON object. Only create backend files.`;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: fullPrompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    const text = response.text.trim();
    return JSON.parse(text);

  } catch (error) {
    console.error("Error calling Gemini API for backend generation:", error);
    throw new Error("Failed to generate backend from AI. The model may have returned an invalid structure or an error.");
  }
}