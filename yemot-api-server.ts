import express, { Request, Response } from 'express';
import { buildYemotMessage, buildYemotRead, isValidIsraeliId } from './yemot-compiler';

const router = express.Router();

router.all('/api/yemot/ivr-webhook', async (req: Request, res: Response) => {
  const params = { ...req.query, ...req.body };
  const apiPhone = String(params.ApiPhone || '');
  const tz = String(params.tz || '');
  const approvalDigits = String(params.approval_digits || '');
  const menuChoice = String(params.menu_choice || '');
  const isHangup = String(params.hangup || '') === 'yes';

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');

  if (isHangup) {
    return res.send('ok');
  }

  if (!tz) {
    return res.send(
      buildYemotRead('שלום וברכה למערכת רישום הלקוחות. אנא הקישו מספר תעודת זהות בן תשע ספרות', 'tz', 9, 9, true)
    );
  }

  if (!isValidIsraeliId(tz)) {
    return res.send(
      buildYemotRead('מספר תעודת הזהות שהוקש אינו תקין. אנא הקישו שוב תשע ספרות', 'tz', 9, 9, true)
    );
  }

  if (!approvalDigits) {
    return res.send(
      buildYemotRead('תודה. כעת אנא הקישו את ארבע הספרות האחרונות של קוד האישור שהונפק באתר', 'approval_digits', 4, 4, true)
    );
  }

  if (!menuChoice) {
    return res.send(
      buildYemotRead('הרישום אומת בהצלחה. לבדיקת מסלול הוי איי פי הקישו אחת. לשליחת סיכום הקישו שתיים. לנציג הקישו תשע', 'menu_choice', 1, 1, false)
    );
  }

  if (menuChoice === '9') {
    return res.send(buildYemotMessage('הנכם מועברים כעת לנציג שירות. אנא המתינו', '/9'));
  }

  if (menuChoice === '2') {
    return res.send(
      buildYemotMessage(`אישור ההצטרפות לטלפון ${apiPhone} וקוד ${approvalDigits} נשמר במערכת. תודה ולהתראות`, '/')
    );
  }

  return res.send(
    buildYemotMessage(`לקוח יקר, חשבונך עבור תעודת זהות ${tz} פעיל במסלול וי איי פי. תודה ולהתראות`, '/')
  );
});

export default router;