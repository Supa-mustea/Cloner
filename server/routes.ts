import type { Express } from "express";
import { createServer, type Server } from "http";
import { cloneWebsite, generateBackend } from "./services/gemini";
import { 
  cloneRequestSchema, 
  generateBackendRequestSchema,
  createProjectSchema,
  updateProjectSchema 
} from "@shared/schema";
import { storage } from "./storage";

export function registerRoutes(app: Express): Server {
  // Clone website endpoint
  app.post("/api/clone", async (req, res) => {
    try {
      const validated = cloneRequestSchema.parse(req.body);
      const result = await cloneWebsite(validated.url, validated.prompt);
      res.json(result);
    } catch (error) {
      console.error("Clone error:", error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Failed to clone website" 
      });
    }
  });

  // Generate backend endpoint
  app.post("/api/generate-backend", async (req, res) => {
    try {
      const validated = generateBackendRequestSchema.parse(req.body);
      const result = await generateBackend(
        validated.framework,
        validated.files,
        validated.prompt
      );
      res.json(result);
    } catch (error) {
      console.error("Generate backend error:", error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Failed to generate backend" 
      });
    }
  });

  // Get all projects
  app.get("/api/projects", async (req, res) => {
    try {
      const projects = await storage.getAllProjects();
      res.json(projects);
    } catch (error) {
      console.error("Get projects error:", error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Failed to get projects" 
      });
    }
  });

  // Get single project
  app.get("/api/projects/:id", async (req, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }
      res.json(project);
    } catch (error) {
      console.error("Get project error:", error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Failed to get project" 
      });
    }
  });

  // Create project
  app.post("/api/projects", async (req, res) => {
    try {
      const validated = createProjectSchema.parse(req.body);
      const project = await storage.createProject(validated);
      res.json(project);
    } catch (error) {
      console.error("Create project error:", error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Failed to create project" 
      });
    }
  });

  // Update project
  app.patch("/api/projects/:id", async (req, res) => {
    try {
      const validated = updateProjectSchema.parse(req.body);
      const project = await storage.updateProject(req.params.id, validated);
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }
      res.json(project);
    } catch (error) {
      console.error("Update project error:", error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Failed to update project" 
      });
    }
  });

  // Delete project
  app.delete("/api/projects/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteProject(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Project not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Delete project error:", error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Failed to delete project" 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
