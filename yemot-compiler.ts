export interface YemotExtConfig {
  title: string;
  apiLink: string;
  errorGoto: string;
  sendPhone?: boolean;
  sendDid?: boolean;
  sendHangup?: boolean;
  extraParams?: Record<string, string>;
}

export function compileExtIni(config: YemotExtConfig): { ini: string; errors: string[] } {
  const errors: string[] = [];
  if (!config.apiLink.startsWith('https://')) {
    errors.push('api_link must use HTTPS for production Yemot API extensions');
  }
  if (!config.errorGoto.startsWith('/')) {
    errors.push('api_error_goto must start with / (e.g. /9)');
  }

  const lines: string[] = [
    'type=api',
    `title=${config.title.replace(/[\r\n]/g, ' ')}`,
    `api_link=${config.apiLink}`,
    `api_phone_send=${config.sendPhone === false ? 'no' : 'yes'}`,
    `api_did_send=${config.sendDid === false ? 'no' : 'yes'}`,
    'api_extension_send=yes',
    'api_enter_id_send=yes',
    `api_hangup_send=${config.sendHangup === false ? 'no' : 'yes'}`,
    'say_details=no',
    'white_list=no'
  ];

  const extras = Object.entries(config.extraParams || {});
  extras.forEach(([key, val], idx) => {
    lines.push(`api_add_${idx}=${key}=${val}`);
  });
  lines.push(`api_error_goto=${config.errorGoto}`);

  return { ini: lines.join('\n'), errors };
}

export function buildYemotRead(ttsText: string, varName: string, minDigits: number, maxDigits: number, allowAsterisk = true): string {
  const cleanTts = ttsText.replace(/[=&]/g, ' ').trim();
  return `read=t-${cleanTts}=${varName},no,${minDigits},${maxDigits},7,Digits,${allowAsterisk ? 'yes' : 'no'},no`;
}

export function buildYemotMessage(ttsText: string, goToFolder?: string): string {
  const cleanTts = ttsText.replace(/[=&]/g, ' ').trim();
  const base = `id_list_message=t-${cleanTts}`;
  return goToFolder ? `${base}&go_to_folder=${goToFolder}` : base;
}

export function isValidIsraeliId(rawId: string): boolean {
  const id = rawId.trim().padStart(9, '0');
  if (!/^\d{9}$/.test(id)) return false;
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    let num = Number(id[i]) * ((i % 2) + 1);
    if (num > 9) num -= 9;
    sum += num;
  }
  return sum % 10 === 0;
}