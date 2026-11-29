# Green Valley Residencia – Member Portal (React)

Housing society ka online file/installment portal. Do hissay hain:

**Member portal** – har file holder ka apna login (CNIC ya file number + password)
- Dashboard: har file ki detail, total / paid / remaining, aur installment track
- Poora installment schedule (paid, due soon, overdue, upcoming) + late surcharge
- Online payment flow: JazzCash, Easypaisa, card (demo), ya bank challan print
- Receipts (print / PDF), notices, profile aur password change

**Admin panel (site office)**
- Overview: recovery, outstanding, overdue, block-wise position
- Files: search/filter, file detail, office mein payment record karna
- New booking: naya member + plot + installment plan (preview ke saath)
- File transfer, plot number allot karna (balloting ke baad)
- Members (password reset), Payments (CSV export), Defaulters (WhatsApp reminder)
- Notices post karna

## Demo logins
| Role | Login | Password |
|---|---|---|
| Member (2 files) | 35401-1234567-1 | 123456 |
| Member (overdue) | GVR-1004 | 123456 |
| Admin | admin | admin123 |

## Computer par chalana
```bash
npm install
npm run dev
```
Phir browser mein http://localhost:5173 kholein.

## Vercel par host karna
1. Project ko GitHub repository mein upload karein.
2. vercel.com par login karein → **Add New → Project** → apni repo select karein.
3. Framework "Vite" khud detect ho jayega (Build: `npm run build`, Output: `dist`). **Deploy** dabayein.

## Netlify par host karna
- **Asaan tareeqa:** `npm run build` chalayein, phir app.netlify.com/drop par `dist` folder drag & drop kar dein.
- **GitHub se:** Netlify → Add new site → Import from Git → repo select karein. `netlify.toml` settings khud utha lega.

## Society ki details badalna
`src/config.js` mein naam, address, phone, bank account, late fee %, transfer fee, blocks aur plot sizes badlein.

## Zaroori: live system ke liye kya chahiye
Ye version **frontend demo** hai. Data browser ke localStorage mein save hota hai, is liye:
- har device/browser ka data alag hai, aur passwords browser mein plain hain
- payment sirf simulate hoti hai, asal paise nahi katte

Asal society ke liye ye cheezein add karni hongi:
1. **Backend + database** (jaise Node.js/Express ya Laravel + PostgreSQL/MySQL, ya Supabase/Firebase). `src/context/DataContext.jsx` ke functions (`payInstallments`, `addFile`, `transferFile` waghera) ko API calls se replace karein; UI wahi rahega.
2. **Secure login**: passwords hash karke server par, OTP SMS verification.
3. **Payment gateway**: JazzCash / Easypaisa / bank gateway ka merchant account. Payment confirmation server par (callback/IPN) verify ho, browser par nahi.
4. **1Bill / Kuickpay challan** integration agar bank challan online pay karwana ho.
5. SMS/WhatsApp Business API reminders ke liye.

## Folder structure
```
src/
  config.js              society settings
  utils.js               dates, amounts, status logic
  data/schedule.js       installment plan generator
  data/seed.js           demo data
  context/               data + login state
  components/            layout, schedule track, tables, modal
  pages/member/          member portal screens
  pages/admin/           admin panel screens
  pages/ReceiptPage.jsx  printable receipt
  pages/ChallanPage.jsx  printable bank challan (3 copies)
```
