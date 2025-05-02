import { MailService } from '@sendgrid/mail';

if (!process.env.SENDGRID_API_KEY) {
  throw new Error('SENDGRID_API_KEY environment variable must be set');
}

const mailService = new MailService();
mailService.setApiKey(process.env.SENDGRID_API_KEY);

const EMAIL_FROM = 'no-reply@psyarcana.com';
const FRONTEND_URL = process.env.FRONTEND_URL || 'https://psyarcana.com';

/**
 * Send a confirmation email to a new user.
 * @param {string} to - Recipient email address.
 * @param {string} token - Confirmation token.
 * @param {string} firstName - (Optional) User's first name for personalization.
 */
export async function sendConfirmationEmail(to: string, token: string, firstName: string = ''): Promise<boolean> {
  try {
    // We need to use a COMPLETE URL for the email verification link to work in email clients
  // Try multiple Replit environment variables to get the correct domain
  let domain = process.env.REPLIT_DEV_DOMAIN || process.env.REPLIT_DOMAINS || 'psyarcana.replit.app';
  const BASE_URL = `https://${domain}`;
  const confirmUrl = `${BASE_URL}/confirm-email?token=${token}`;
  console.log('Generated confirmation URL:', confirmUrl); // Log the URL for debugging
    const msg = {
      to,
      from: EMAIL_FROM,
      subject: 'Confirm Your PsyArcana Account',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
          <div style="text-align: center; margin-bottom: 20px;">
            <img src="${FRONTEND_URL}/logos/PsyArcana_LOGO_Hori.png" alt="PsyArcana Logo" style="max-width: 200px;">
          </div>
          <div style="background-color: #f7f7f7; border-radius: 8px; padding: 20px; margin-bottom: 20px;">
            <h2 style="color: #2C9678; margin-top: 0;">Welcome to PsyArcana!</h2>
            <p>Hi ${firstName || 'there'},</p>
            <p>Thank you for signing up! To complete your registration and access all the features of PsyArcana, please verify your email address by clicking the button below.</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${confirmUrl}" style="background-color: #2C9678; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold;">Verify Email Address</a>
            </div>
            <p>If the button doesn't work, you can also copy and paste this link into your browser:</p>
            <p style="word-break: break-all; background-color: #eee; padding: 10px; border-radius: 4px; font-size: 14px;">${confirmUrl}</p>
          </div>
          <div style="font-size: 12px; color: #666; text-align: center;">
            <p>This email was sent to you because someone (hopefully you) signed up for an account at PsyArcana using this email address.</p>
            <p>If you did not sign up for an account, you can safely ignore this email.</p>
          </div>
        </div>
      `,
      tracking_settings: {
        click_tracking: { enable: false, enable_text: false },
        open_tracking: { enable: true }
      }
    };

    // Send mail
    await mailService.send(msg);
    return true;
  } catch (error) {
    console.error('Error sending confirmation email:', error);
    return false;
  }
}
