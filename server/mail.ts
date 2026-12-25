import nodemailer from 'nodemailer';

export type Mail = { to: string; subject: string; text: string };

// Email is optional: without SMTP_URL and MAIL_FROM the features that need it say so instead of failing silently.
export function createMailer(env: Record<string, string | undefined> = process.env) {
  const url = env.SMTP_URL?.trim(), from = env.MAIL_FROM?.trim();
  if (!url || !from) return null;
  const transport = nodemailer.createTransport(url, { from });
  return { send: async (mail: Mail) => { await transport.sendMail(mail); } };
}
export type Mailer = NonNullable<ReturnType<typeof createMailer>>;

export function passwordResetMail(link: string, language: unknown): Pick<Mail, 'subject' | 'text'> {
  return language === 'sq'
    ? {
        subject: 'Rivendos fjalëkalimin tënd në ShqipOps',
        text: `Dikush kërkoi të rivendosë fjalëkalimin e llogarisë suaj në ShqipOps.\n\nHapni këtë lidhje brenda një ore për të zgjedhur një fjalëkalim të ri:\n${link}\n\nNëse nuk e kërkuat ju, mos bëni asgjë. Fjalëkalimi juaj nuk ka ndryshuar.`,
      }
    : {
        subject: 'Reset your ShqipOps password',
        text: `Someone asked to reset the password of your ShqipOps account.\n\nOpen this link within one hour to choose a new password:\n${link}\n\nIf it wasn't you, do nothing. Your password has not changed.`,
      };
}
