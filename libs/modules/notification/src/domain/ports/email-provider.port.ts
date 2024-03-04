export const IEmailProvider = Symbol('IEmailProvider');

export interface IEmailProvider {
  send(
    to: string,
    subject: string,
    body: string,
    templateId?: string,
  ): Promise<EmailSendResult>;
}

export interface EmailSendResult {
  success: boolean;
  messageId?: string;
  error?: string;
}
