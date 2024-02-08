export interface ISmsProvider {
  send(to: string, body: string, templateId?: string): Promise<SmsSendResult>;
}

export interface SmsSendResult {
  success: boolean;
  messageId?: string;
  error?: string;
}
