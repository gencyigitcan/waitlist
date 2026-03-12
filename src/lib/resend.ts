import { Resend } from "resend";
import { supabase } from "./supabase";

let _resend: Resend | null = null;

function getResend(): Resend {
  if (_resend) return _resend;
  _resend = new Resend(process.env.RESEND_API_KEY);
  return _resend;
}

const FROM_EMAIL_DEFAULT = "Antigravity <onboarding@resend.dev>";

export async function sendConfirmationEmail(to: string, project: string) {
  try {
    let fromEmail = FROM_EMAIL_DEFAULT;
    let subject = "Bekleme Listesine Eklendiniz ✓";
    let htmlContent = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px; background: #0a0a0a; color: #e5e5e5; border-radius: 12px;">
          <h2 style="color: #ffffff; margin: 0 0 16px;">Demo talebiniz alındı 🎉</h2>
          <p style="line-height: 1.6; color: #a3a3a3;">
            Demo talebiniz alındı, bekleme listesine eklendiniz. Size en kısa sürede geri dönüş yapacağız.
          </p>
          <hr style="border: none; border-top: 1px solid #262626; margin: 24px 0;" />
          <p style="font-size: 12px; color: #525252;">Antigravity Waitlist Hub</p>
        </div>
      `;

    // Fetch both project specific and __default__ settings
    const { data: settingsList } = await supabase
        .from("project_settings")
        .select("project, email_from_name, email_subject, email_html")
        .in("project", [project, "__default__"]);

    if (settingsList && settingsList.length > 0) {
        // Find default and project specific settings
        const defaultSettings = settingsList.find(s => s.project === "__default__");
        const projectSettings = settingsList.find(s => s.project === project);

        // Apply default settings first
        if (defaultSettings) {
            if (defaultSettings.email_from_name) fromEmail = `${defaultSettings.email_from_name} <onboarding@resend.dev>`;
            if (defaultSettings.email_subject) subject = defaultSettings.email_subject;
            if (defaultSettings.email_html) htmlContent = defaultSettings.email_html;
        }

        // Apply project settings (overrides default)
        if (projectSettings) {
            if (projectSettings.email_from_name) fromEmail = `${projectSettings.email_from_name} <onboarding@resend.dev>`;
            if (projectSettings.email_subject) subject = projectSettings.email_subject;
            if (projectSettings.email_html) htmlContent = projectSettings.email_html;
        }
    }

    await getResend().emails.send({
      from: fromEmail,
      to,
      subject,
      html: htmlContent,
    });
  } catch (error) {
    console.error("Failed to send confirmation email:", error);
  }
}

export async function notifyAdmin(entry: {
  email: string;
  project: string;
  source: string;
}) {
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL;
  if (!adminEmail) return;

  try {
    await getResend().emails.send({
      from: FROM_EMAIL_DEFAULT,
      to: adminEmail,
      subject: `New Waitlist Signup — ${entry.project}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px; background: #0a0a0a; color: #e5e5e5; border-radius: 12px;">
          <h2 style="color: #ffffff; margin: 0 0 16px;">New Waitlist Signup</h2>
          <table style="width: 100%; border-collapse: collapse;">
            <tr><td style="padding: 8px 0; color: #737373;">Email</td><td style="padding: 8px 0; color: #e5e5e5;">${entry.email}</td></tr>
            <tr><td style="padding: 8px 0; color: #737373;">Project</td><td style="padding: 8px 0; color: #e5e5e5;">${entry.project}</td></tr>
            <tr><td style="padding: 8px 0; color: #737373;">Source</td><td style="padding: 8px 0; color: #e5e5e5;">${entry.source}</td></tr>
          </table>
          <hr style="border: none; border-top: 1px solid #262626; margin: 24px 0;" />
          <p style="font-size: 12px; color: #525252;">Antigravity Waitlist Hub</p>
        </div>
      `,
    });
  } catch (error) {
    console.error("Failed to notify admin:", error);
  }
}
