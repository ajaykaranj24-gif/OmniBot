export type AIModel = 'gemini' | 'claude' | 'gpt' | 'deepseek';

export interface AIResponse {
  model: AIModel;
  text: string;
  loading: boolean;
  error?: string;
}

export interface PageContext {
  title: string;
  url: string;
  content: string;
  mcqs?: MCQOption[];
  screenshot?: string; // base64
  videoContext?: string; // Transcribed text or key info from uploaded videos
}

export interface MCQOption {
  id: string;
  text: string;
  selector: string; // CSS selector to click
}

export interface AnalysisResult {
  explanation?: string;
  correctOptionId?: string;
  subject: 'chemistry' | 'physics' | 'other';
}
