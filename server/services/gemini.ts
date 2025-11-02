import { GoogleGenAI } from "@google/genai";
import { FileNode } from "@shared/schema";

// Initialize Gemini AI  
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function cloneWebsite(url: string, prompt?: string): Promise<{ files: FileNode[] }> {
  const systemPrompt = `You are an expert web developer. Your task is to analyze a website and generate a complete clone with HTML, CSS, and JavaScript files.

Generate a file structure with proper organization. Return a JSON object with this structure:
{
  "files": [
    {
      "id": "unique-id",
      "name": "filename.ext",
      "type": "file" | "folder",
      "content": "file content (only for files)",
      "language": "html" | "css" | "javascript" | "json" (only for files),
      "path": "/path/to/file",
      "children": [] (only for folders)
    }
  ]
}

Create a professional, modern website with:
1. An index.html file with semantic HTML
2. A styles.css file with modern CSS styling
3. A script.js file for any interactivity
4. Any additional assets or files needed

${prompt ? `Additional requirements: ${prompt}` : ''}

Make the clone visually appealing and functional.
Return ONLY the JSON object, no markdown formatting.`;

  const userPrompt = `Clone the website at: ${url}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash-exp",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
      },
      contents: userPrompt,
    });

    let jsonText = response.text || "{}";

    // Clean up the response text in case it contains markdown code blocks
    jsonText = jsonText.trim();
    if (jsonText.startsWith("```json")) {
      jsonText = jsonText.replace(/^```json\s*/, "").replace(/\s*```$/, "");
    } else if (jsonText.startsWith("```")) {
      jsonText = jsonText.replace(/^```\s*/, "").replace(/\s*```$/, "");
    }

    let parsedResult;
    try {
      parsedResult = JSON.parse(jsonText);
    } catch (parseError) {
      console.error("Failed to parse AI response:", jsonText);
      throw new Error("AI returned invalid JSON format. Please try again.");
    }

    // Validate that the response has the expected structure
    if (!parsedResult.files || !Array.isArray(parsedResult.files)) {
      console.error("Invalid AI response structure:", parsedResult);
      throw new Error("AI response missing files array. Please try again.");
    }

    // Validate that files array is not empty
    if (parsedResult.files.length === 0) {
      throw new Error("AI generated no files. Please check the URL or try a different website.");
    }

    return parsedResult;
  } catch (error) {
    console.error("Gemini API error:", error);

    // Provide more specific error messages
    if (error instanceof Error) {
      if (error.message.includes("API key")) {
        throw new Error("Invalid or missing Gemini API key. Please check your environment variables.");
      } else if (error.message.includes("quota") || error.message.includes("rate limit")) {
        throw new Error("API rate limit exceeded. Please try again in a moment.");
      } else if (error.message.includes("JSON") || error.message.includes("files array")) {
        throw error; // Re-throw our custom parsing errors
      }
    }

    throw new Error("Failed to clone website. Please try again or check the URL.");
  }
}

export async function generateBackend(
  framework: 'nodejs' | 'python' | 'go',
  existingFiles: FileNode[],
  prompt?: string
): Promise<{ files: FileNode[] }> {
  // Validate input
  if (!existingFiles || existingFiles.length === 0) {
    throw new Error("No existing files provided. Please clone a website first before generating backend.");
  }

  const frameworkDetails = {
    nodejs: {
      name: 'Node.js with Express',
      files: ['server.js', 'package.json', 'routes/api.js', 'models/User.js'],
      description: 'Fast, minimal web framework for Node.js'
    },
    python: {
      name: 'Python with Flask',
      files: ['app.py', 'requirements.txt', 'routes/api.py', 'models/user.py'],
      description: 'Lightweight WSGI web application framework'
    },
    go: {
      name: 'Go with Gin',
      files: ['main.go', 'go.mod', 'handlers/api.go', 'models/user.go'],
      description: 'High-performance HTTP web framework'
    }
  };

  const details = frameworkDetails[framework];

  // Serialize existing files into a readable format for the AI
  const filesDescription = serializeFileTree(existingFiles);

  const systemPrompt = `You are an expert backend developer. Generate a complete ${details.name} backend application.

Analyze the existing frontend files and create a complementary backend with:
1. RESTful API endpoints
2. Database models/schemas
3. Authentication (if needed)
4. CORS configuration
5. Error handling
6. Environment configuration

${prompt ? `Additional requirements: ${prompt}` : ''}

Return a JSON object with this structure:
{
  "files": [
    {
      "id": "unique-id",
      "name": "filename.ext",
      "type": "file" | "folder",
      "content": "file content (only for files)",
      "language": "javascript" | "python" | "go" | "json" (based on framework),
      "path": "/path/to/file",
      "children": [] (only for folders)
    }
  ]
}

Create a production-ready backend with best practices for ${details.name}.
Include example API endpoints for common operations (CRUD).
The backend files should be in a separate folder (e.g., "backend/" or "server/").
Return ONLY the JSON object, no markdown formatting.`;

  const userPrompt = `Generate a ${details.name} backend for this project.

Here are the existing frontend files:
${filesDescription}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash-exp",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
      },
      contents: userPrompt,
    });

    let jsonText = response.text || "{}";

    // Clean up the response text in case it contains markdown code blocks
    jsonText = jsonText.trim();
    if (jsonText.startsWith("```json")) {
      jsonText = jsonText.replace(/^```json\s*/, "").replace(/\s*```$/, "");
    } else if (jsonText.startsWith("```")) {
      jsonText = jsonText.replace(/^```\s*/, "").replace(/\s*```$/, "");
    }

    let parsedResult;
    try {
      parsedResult = JSON.parse(jsonText);
    } catch (parseError) {
      console.error("Failed to parse AI response:", jsonText);
      throw new Error("AI returned invalid JSON format. Please try again.");
    }

    // Validate that the response has the expected structure
    if (!parsedResult.files || !Array.isArray(parsedResult.files)) {
      console.error("Invalid AI response structure:", parsedResult);
      throw new Error("AI response missing files array. Please try again.");
    }

    // Validate that files array is not empty
    if (parsedResult.files.length === 0) {
      throw new Error("AI generated no backend files. Please provide more specific requirements.");
    }

    // Merge the new backend files with existing files
    const mergedFiles = mergeFileTrees(existingFiles, parsedResult.files);

    return { files: mergedFiles };
  } catch (error) {
    console.error("Gemini API error:", error);

    // Provide more specific error messages
    if (error instanceof Error) {
      if (error.message.includes("API key")) {
        throw new Error("Invalid or missing Gemini API key. Please check your environment variables.");
      } else if (error.message.includes("quota") || error.message.includes("rate limit")) {
        throw new Error("API rate limit exceeded. Please try again in a moment.");
      } else if (error.message.includes("JSON") || error.message.includes("files array")) {
        throw error; // Re-throw our custom parsing errors
      }
    }

    throw new Error("Failed to generate backend. Please try again or provide more specific requirements.");
  }
}

// Helper function to serialize file tree into a readable format
function serializeFileTree(files: FileNode[], indent: number = 0): string {
  let result = '';
  for (const file of files) {
    const prefix = '  '.repeat(indent);
    if (file.type === 'file') {
      result += `${prefix}- ${file.name} (${file.language || 'text'})\n`;
      if (file.content && file.content.length < 500) {
        result += `${prefix}  Content preview: ${file.content.substring(0, 200)}...\n`;
      }
    } else if (file.type === 'folder') {
      result += `${prefix}📁 ${file.name}/\n`;
      if (file.children) {
        result += serializeFileTree(file.children, indent + 1);
      }
    }
  }
  return result;
}

// Helper function to merge two file trees, allowing replacement of existing files
function mergeFileTrees(existing: FileNode[], newFiles: FileNode[]): FileNode[] {
  // Create a copy of existing files
  const result: FileNode[] = [...existing];

  // Add or replace with new files
  for (const newFile of newFiles) {
    const existingIndex = result.findIndex(f => f.path === newFile.path);
    if (existingIndex >= 0) {
      // Replace existing file with new one (for backend regeneration)
      result[existingIndex] = newFile;
    } else {
      // Add new file
      result.push(newFile);
    }
  }

  return result;
}