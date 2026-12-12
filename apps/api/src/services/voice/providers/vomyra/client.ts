import { VoiceProvider, CreateAssistantInput, InitiateCallInput, ProviderCall } from '../../types';
import { optionalEnv, requireEnv } from '../../../../config/env';
import { sanitizeCallLogSummary } from '../../../../utils/redact';

export class VomyraClient implements VoiceProvider {
  private apiKey: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = optionalEnv('VOMYRA_API_KEY', process.env.VOMYRA_API_KEY || '')!;
    this.baseUrl = optionalEnv('VOMYRA_BASE_URL', 'https://api.vomyra.com')!;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}, timeoutMs: number = 10000): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      'x-api-key': this.apiKey,
      'Authorization': `Bearer ${this.apiKey}`,
      ...options.headers,
    };

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    let response: Response;
    try {
      response = await fetch(url, { ...options, headers, signal: options.signal || controller.signal });
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        throw new Error(`Vomyra API Timeout after ${timeoutMs}ms on ${endpoint}`);
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
    
    if (!response.ok) {
      const errorText = await response.text();
      let parsedError = errorText;
      try {
        const jsonErr = JSON.parse(errorText);
        parsedError = jsonErr.error?.message || jsonErr.message || errorText;
      } catch (e) {}
      throw new Error(`Vomyra API Error (${response.status}): ${parsedError}`);
    }

    return response.json() as Promise<T>;
  }

  /**
   * Create Assistant on Vomyra API
   */
  async createAssistant(input: CreateAssistantInput): Promise<any> {
    const sanitizedInput = { ...input };

    // Strip custom integrations that Vomyra API doesn't support
    const customIntegrations = ['petpooja', 'gsheets', 'gcal', 'webhook'];
    for (const key of customIntegrations) {
      delete sanitizedInput[key];
    }

    if (sanitizedInput.voice) {
      const voiceObj = { ...sanitizedInput.voice };
      if (!voiceObj.tts_model || voiceObj.tts_model === null) {
        delete voiceObj.tts_model;
      }
      sanitizedInput.voice = voiceObj;
    }

    console.log("Sending sanitized assistant payload to Vomyra API:", JSON.stringify(sanitizedInput));

    return await this.request<any>('/v1/assistants', {
      method: 'POST',
      body: JSON.stringify(sanitizedInput),
    });
  }

  async getAssistant(id: string): Promise<any> {
    return await this.request<any>(`/v1/assistants/${id}`, {
      method: 'GET',
    });
  }

  async updateAssistant(id: string, input: any): Promise<any> {
    const sanitizedInput = { ...input };

    // Strip custom integrations that Vomyra API doesn't support
    const customIntegrations = ['petpooja', 'gsheets', 'gcal', 'webhook'];
    for (const key of customIntegrations) {
      delete sanitizedInput[key];
    }

    if (sanitizedInput.voice && (sanitizedInput.voice.tts_model === null || !sanitizedInput.voice.tts_model)) {
      delete sanitizedInput.voice.tts_model;
    }
    return await this.request<any>(`/v1/assistants/${id}`, {
      method: 'PUT',
      body: JSON.stringify(sanitizedInput),
    });
  }

  /**
   * Archive / Mark Deleted on Vomyra API
   * (Vomyra API disables HTTP DELETE to prevent accidental data loss, so we rename to [DELETED])
   */
  async deleteAssistant(id: string): Promise<any> {
    try {
      return await this.request<any>(`/v1/assistants/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ name: `[DELETED_${Date.now().toString().slice(-4)}]` })
      });
    } catch (err: any) {
      console.warn(`Vomyra API archive assistant ${id} error:`, err.message);
      return { success: true };
    }
  }

  async assignTool(assistantId: string, toolId: string): Promise<any> {
    return await this.request<any>(`/v1/assistants/${assistantId}/tools`, {
      method: 'POST',
      body: JSON.stringify({ tool_id: toolId }),
    });
  }

  async unassignTool(assistantId: string, toolId: string): Promise<any> {
    return await this.request<any>(`/v1/assistants/${assistantId}/tools/${toolId}`, {
      method: 'DELETE',
    });
  }

  async getToolTypes(): Promise<any[]> {
    const res = await this.request<any>('/v1/tool-types', { method: 'GET' });
    return Array.isArray(res) ? res : res.data || [];
  }

  async listTools(): Promise<any[]> {
    const res = await this.request<any>('/v1/tools', { method: 'GET' });
    return Array.isArray(res) ? res : res.data || [];
  }

  async createTool(payload: any): Promise<any> {
    return await this.request<any>('/v1/tools', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async initiateCall(input: InitiateCallInput): Promise<ProviderCall> {
    const payload: any = {
      customer_number: String(input.customer_number).trim(),
      customer_name: (input.customer_name || 'Customer').trim()
    };

    if (input.customer_country_code) {
      payload.customer_country_code = input.customer_country_code;
    }

    if (input.additional_data && Object.keys(input.additional_data).length > 0) {
      payload.additional_data = input.additional_data;
    }

    // Exactly one of assigned_number or assistant_id must be sent.
    // Outbound PSTN routing requires assigned_number (caller ID) on Vomyra.
    if (input.assigned_number) {
      payload.assigned_number = String(input.assigned_number).trim();
    } else if (input.assistant_id) {
      payload.assistant_id = input.assistant_id;
    }

    console.log('[VomyraClient] Sending call payload to /v1/calls:', JSON.stringify(sanitizeCallLogSummary(payload)));

    const response = await this.request<any>('/v1/calls', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    return (response.data || response) as ProviderCall;
  }

  async getCall(id: string): Promise<ProviderCall> {
    const response = await this.request<any>(`/v1/calls/${id}`, {
      method: 'GET',
    });
    return (response.data || response) as ProviderCall;
  }

  async getCallTranscript(id: string): Promise<any> {
    return await this.request<any>(`/v1/calls/${id}/transcript`, {
      method: 'GET',
    });
  }

  async getCallRecording(id: string): Promise<any> {
    return await this.request<any>(`/v1/calls/${id}/recording`, {
      method: 'GET',
    });
  }

  async assignPhoneNumber(phoneNumber: string, assistantId: string): Promise<any> {
    return await this.request<any>('/v1/numbers/assignment', {
      method: 'PUT',
      body: JSON.stringify({ phone_number: phoneNumber, assistant_id: assistantId }),
    });
  }

  async unassignPhoneNumber(phoneNumber: string): Promise<any> {
    return await this.request<any>('/v1/numbers/assignment', {
      method: 'DELETE',
      body: JSON.stringify({ phone_number: phoneNumber }),
    });
  }

  async getWhatsAppNumbers(): Promise<any[]> {
    const res = await this.request<any>('/v1/whatsapp/numbers', { method: 'GET' });
    return Array.isArray(res) ? res : res.data || [];
  }

  async initiateWhatsAppCall(payload: {
    customer_number: string;
    customer_country_code?: string;
    customer_name?: string;
    whatsapp_number: string;
    additional_data?: Record<string, any>;
  }): Promise<any> {
    const res = await this.request<any>('/v1/whatsapp/calls', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data || res;
  }
}

