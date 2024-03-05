export interface ISendGridOptions {
  apiKey: string;
  fromEmail: string;
  fromName?: string;
  dynamicTemplateData?: Record<string, unknown>;
}

export const SENDGRID_MODULE_OPTIONS = Symbol('SENDGRID_MODULE_OPTIONS');
