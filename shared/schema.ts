import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export interface FileNode {
  id: string;
  name: string;
  type: 'file' | 'folder';
  content?: string;
  language?: string;
  children?: FileNode[];
  path: string;
}

export interface Project {
  id: string;
  name: string;
  url?: string;
  files: FileNode[];
  currentFileId?: string;
  framework?: 'nodejs' | 'python' | 'go';
  createdAt: number;
  updatedAt: number;
}

export interface VersionSnapshot {
  id: string;
  timestamp: number;
  fileId: string;
  fileName: string;
  content: string;
  label?: string;
}

export interface CloneRequest {
  url: string;
  prompt?: string;
}

export interface GenerateBackendRequest {
  framework: 'nodejs' | 'python' | 'go';
  files: FileNode[];
  prompt?: string;
}

export const cloneRequestSchema = z.object({
  url: z.string().url(),
  prompt: z.string().optional(),
});

// Recursive schema for FileNode
const fileNodeSchema: z.ZodType<FileNode> = z.lazy(() =>
  z.object({
    id: z.string(),
    name: z.string(),
    type: z.enum(['file', 'folder']),
    content: z.string().optional(),
    language: z.string().optional(),
    children: z.array(fileNodeSchema).optional(),
    path: z.string(),
  })
);

export const generateBackendRequestSchema = z.object({
  framework: z.enum(['nodejs', 'python', 'go']),
  files: z.array(fileNodeSchema),
  prompt: z.string().optional(),
});

export const createProjectSchema = z.object({
  name: z.string(),
  url: z.string().optional(),
  files: z.array(fileNodeSchema),
  currentFileId: z.string().optional(),
  framework: z.enum(['nodejs', 'python', 'go']).optional(),
});

export const updateProjectSchema = z.object({
  name: z.string().optional(),
  url: z.string().optional(),
  files: z.array(fileNodeSchema).optional(),
  currentFileId: z.string().optional(),
  framework: z.enum(['nodejs', 'python', 'go']).optional(),
});

export type CloneRequestType = z.infer<typeof cloneRequestSchema>;
export type GenerateBackendRequestType = z.infer<typeof generateBackendRequestSchema>;
export type CreateProjectType = z.infer<typeof createProjectSchema>;
export type UpdateProjectType = z.infer<typeof updateProjectSchema>;
