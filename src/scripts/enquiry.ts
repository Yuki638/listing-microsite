export type Enquiry = { name: string; email: string; slot: string };
export type Problem = { field: 'name' | 'email' | 'slot'; message: string } | null;

// Same shape as the browser's type="email" check, so the message matches what the input reports.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function checkEnquiry({ name, email, slot }: Enquiry): Problem {
  if (!name.trim()) return { field: 'name', message: 'Add your name so the agent knows who to expect.' };
  if (!EMAIL.test(email.trim())) return { field: 'email', message: 'That email address looks incomplete. Write it as name@example.com.' };
  if (!slot) return { field: 'slot', message: 'Pick a time that suits you, or a video call.' };
  return null;
}

export const DEMO_NOTICE =
  'Nothing was sent. Sorrel Court is a demo property made for a Yuki Works showcase, so this form has no inbox behind it. On a real listing, your request would go to the letting agent here.';
