export interface EmailTemplateData {
  [key: string]: string | number | boolean | null | undefined;
}

export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
}

export class EmailTemplateEngine {
  private templates: Map<string, EmailTemplate> = new Map();

  register(template: EmailTemplate) {
    this.templates.set(template.id, template);
  }

  getTemplate(id: string): EmailTemplate | undefined {
    return this.templates.get(id);
  }

  render(
    templateId: string,
    data: EmailTemplateData,
  ): { subject: string; body: string } | null {
    const template = this.templates.get(templateId);
    if (!template) return null;

    return {
      subject: this.renderString(template.subject, data),
      body: this.renderString(template.body, data),
    };
  }

  private renderString(template: string, data: EmailTemplateData): string {
    return template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
      const value = data[key];
      return value !== undefined && value !== null ? String(value) : '';
    });
  }
}

export const emailTemplateEngine = new EmailTemplateEngine();

emailTemplateEngine.register({
  id: 'welcome',
  name: 'Welcome Email',
  subject: 'Welcome to {{appName}}!',
  body: `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: #4F46E5; color: white; padding: 20px; text-align: center; }
    .content { padding: 20px; background: #f9f9f9; }
    .button { display: inline-block; background: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 20px 0; }
    .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Welcome to {{appName}}!</h1>
    </div>
    <div class="content">
      <p>Hi {{firstName}},</p>
      <p>Thank you for joining {{appName}}! We're excited to have you on board.</p>
      <a href="{{verificationUrl}}" class="button">Verify Your Email</a>
      <p>If you didn't create this account, please ignore this email.</p>
    </div>
    <div class="footer">
      <p>&copy; ${new Date().getFullYear()} {{appName}}. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
  `,
});

emailTemplateEngine.register({
  id: 'login-alert',
  name: 'Login Alert',
  subject: 'New login to your {{appName}} account',
  body: `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .alert { background: #FEF3C7; border-left: 4px solid #F59E0B; padding: 15px; margin: 20px 0; }
    .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <h2>New Login Detected</h2>
    <div class="alert">
      <strong>New sign-in to your account</strong>
    </div>
    <p>If this was you, no action needed.</p>
    <p>If this wasn't you, please reset your password immediately.</p>
    <div class="footer">
      <p>&copy; ${new Date().getFullYear()} {{appName}}</p>
    </div>
  </div>
</body>
</html>
  `,
});

emailTemplateEngine.register({
  id: 'password-reset',
  name: 'Password Reset',
  subject: 'Reset your {{appName}} password',
  body: `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .warning { background: #FEE2E2; border-left: 4px solid #EF4444; padding: 15px; margin: 20px 0; }
    .button { display: inline-block; background: #EF4444; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 20px 0; }
    .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <h2>Password Reset Request</h2>
    <div class="warning">
      <strong>This link expires in 1 hour</strong>
    </div>
    <p>Hi {{firstName}},</p>
    <p>We received a request to reset your password. Click the button below:</p>
    <a href="{{resetUrl}}" class="button">Reset Password</a>
    <p>If you didn't request this, please ignore this email.</p>
    <div class="footer">
      <p>&copy; ${new Date().getFullYear()} {{appName}}</p>
    </div>
  </div>
</body>
</html>
  `,
});
