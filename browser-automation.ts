import readline from 'readline';

function promptUserForPassword(question: string): Promise<string> {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

export interface CustomerPayload {
  fullName: string;
  tz: string;
  phone: string;
  email: string;
  plan: 'basic' | 'pro' | 'vip';
}

export async function runCustomerRegistrationBot(
  page: any,
  customer: CustomerPayload,
  credentials?: { adminPassword?: string }
): Promise<{ confirmationCode: string }> {
  await page.goto('https://portal.autodev-il.example.com/');
  await page.waitForSelector('#customer-registration-form');

  await page.fill('#input-fullname', customer.fullName);
  await page.fill('#input-tz', customer.tz);
  await page.fill('#input-phone', customer.phone);
  await page.fill('#input-email', customer.email);
  await page.selectOption('#select-plan', customer.plan);

  let password = credentials?.adminPassword;
  if (!password) {
    password = await promptUserForPassword('נדרשת סיסמת מנהל/ימות המשיח להשלמת הרישום: ');
  }
  await page.fill('#input-admin-password', password);

  await page.click('#btn-submit-registration');
  await page.waitForSelector('#confirmation-code');

  const confirmationCode = (await page.textContent('#confirmation-code'))?.trim() || '';
  await page.click('#btn-copy-code');
  await page.evaluate((code: string) => navigator.clipboard.writeText(code), confirmationCode);

  return { confirmationCode };
}