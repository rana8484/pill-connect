import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import * as handlebars from 'handlebars';

@Injectable()
export class EmailService {
  private transporter;
  private readonly logger = new Logger(EmailService.name);

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  async sendOtpEmail(to: string, otp: string) {
    const subject = 'Pill Connect — Your password reset code';
    const text = `Your password reset code is: ${otp}. It is valid for 10 minutes.`;
    const html = `
      <p>Your password reset code is:</p>
      <h2>${otp}</h2>
      <p>This code is valid for 10 minutes. If you did not request this, ignore this email.</p>
    `;

    try {
      const info = await this.transporter.sendMail({
        from: process.env.FROM_EMAIL || process.env.SMTP_USER,
        to,
        subject,
        text,
        html,
      });
      this.logger.log(`Sent OTP to ${to} - messageId: ${info.messageId}`);
      return info;
    } catch (err) {
      this.logger.error('Error sending OTP email', err);
      throw err;
    }
  }

  async sendEmailBroadcast(
    recipients: { email: string; name?: string }[],
    subject: string,
    body: string,
    template: string = 'default'
  ) {
    const templateHtml = this.getEmailTemplate(template, {
      subject,
      body,
      currentYear: new Date().getFullYear(),
    });

    const sentEmails: string[] = [];
    const failedEmails: string[] = [];

    this.logger.log(`Starting email broadcast to ${recipients.length} recipients`);

    for (const recipient of recipients) {
      try {
        const personalizedHtml = templateHtml.replace(
          /{{recipientName}}/g,
          recipient.name || 'Valued User'
        );

        const info = await this.transporter.sendMail({
          from: process.env.FROM_EMAIL || process.env.SMTP_USER,
          to: recipient.email,
          subject,
          html: personalizedHtml,
          text: this.htmlToText(body),
        });

        this.logger.log(`Sent broadcast email to ${recipient.email} - messageId: ${info.messageId}`);
        sentEmails.push(recipient.email);
        
        await new Promise(resolve => setTimeout(resolve, 100));
        
      } catch (err) {
        this.logger.error(`Failed to send to ${recipient.email}`, err);
        failedEmails.push(recipient.email);
      }
    }

    return {
      sent: sentEmails,
      failed: failedEmails,
      total: recipients.length,
    };
  }

private getEmailTemplate(templateName: string, data: any): string {
  const defaultTemplate = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Pill Connect</title>
  <style>
    /* Professional Baby Blue Theme */
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #2c3e50;
      margin: 0;
      padding: 20px;
      background-color: #f8fafc;
    }
    .email-wrapper {
      max-width: 600px;
      margin: 0 auto;
      background: white;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
    }
    .header {
      background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
      padding: 32px 24px;
      text-align: center;
      border-bottom: 1px solid #e1f5fe;
    }
    .header h1 {
      margin: 0;
      font-size: 26px;
      font-weight: 600;
      color: #1565c0;
      letter-spacing: 0.3px;
    }
    .header .subtitle {
      margin: 10px 0 0;
      font-size: 15px;
      color: #546e7a;
      font-weight: 400;
    }
    .content {
      padding: 32px 24px;
      background: white;
    }
    .content h2 {
      color: #1976d2;
      margin-top: 0;
      margin-bottom: 20px;
      font-size: 22px;
      font-weight: 600;
      padding-bottom: 12px;
      border-bottom: 2px solid #e1f5fe;
    }
    .content-body {
      color: #455a64;
      font-size: 15px;
      line-height: 1.7;
    }
    .content-body p {
      margin-bottom: 18px;
    }
    .content-body ul, .content-body ol {
      margin: 18px 0;
      padding-left: 22px;
    }
    .content-body li {
      margin-bottom: 8px;
    }
    .signature {
      margin-top: 32px;
      padding-top: 24px;
      border-top: 1px solid #e1f5fe;
      color: #607d8b;
    }
    .signature p {
      margin: 6px 0;
    }
    .signature .team-name {
      color: #1976d2;
      font-weight: 600;
    }
    .footer {
      text-align: center;
      padding: 24px;
      background: #f0f4f8;
      color: #78909c;
      font-size: 13px;
    }
    .footer p {
      margin: 6px 0;
    }
    .footer .copyright {
      color: #546e7a;
      font-size: 12px;
    }
    .divider {
      height: 1px;
      background: linear-gradient(to right, transparent, #bbdefb, transparent);
      margin: 24px 0;
    }
  </style>
</head>
<body>
  <div class="email-wrapper">
    <div class="header">
      <h1>Pill Connect</h1>
      <div class="subtitle">Connecting Communities, Saving Lives</div>
    </div>
    <div class="content">
      <h2>{{subject}}</h2>
      <div class="content-body">
        {{{body}}}
      </div>
      <div class="signature">
        <p>Best regards,</p>
        <p class="team-name">The Pill Connect Team</p>
      </div>
    </div>
    <div class="footer">
      <div class="divider"></div>
      <p class="copyright">&copy; {{currentYear}} Pill Connect. All rights reserved.</p>
      <p>This is an automated system notification. Please do not reply to this email.</p>
    </div>
  </div>
</body>
</html>
  `;

  const compiledTemplate = handlebars.compile(defaultTemplate);
  return compiledTemplate({
    ...data,
    subject: data.subject || 'Notification from Pill Connect',
    body: data.body || '',
    currentYear: data.currentYear || new Date().getFullYear()
  });
}
  private htmlToText(html: string): string {
    return html
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .trim();
  }
}
