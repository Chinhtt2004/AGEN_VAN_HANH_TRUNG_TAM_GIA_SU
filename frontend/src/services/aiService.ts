import { apiClient } from './apiClient';

export interface MarketingPayload {
  type: string;
  subject?: string;
  grade?: string;
  area?: string;
  salary?: number;
  schedule?: string;
  requirement?: string;
  tone?: string;
}

export interface MarketingResult {
  caption: string;
  hashtags: string;
  titleSuggestions: string[];
}

export interface ChatbotResult {
  reply: string;
  intent: string;
  extractedData: Record<string, unknown>;
}

export const aiService = {
  async generateMarketing(payload: MarketingPayload): Promise<MarketingResult> {
    const { data } = await apiClient.post<MarketingResult>('/ai/marketing/generate', payload);
    return data;
  },

  async sendChatbotMessage(message: string, customerType = 'parent'): Promise<ChatbotResult> {
    const { data } = await apiClient.post<ChatbotResult>('/ai/chatbot/message', {
      message,
      customerType,
    });
    return data;
  },
};
