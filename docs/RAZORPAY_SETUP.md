# How to Get Razorpay API Keys (5 minutes)

## Step 1: Sign Up
1. Go to **https://razorpay.com/**
2. Click **"Sign Up"** (top right)
3. Enter:
   - Email address
   - Password
   - Mobile number (Indian number recommended)
4. Verify email and phone

## Step 2: Complete Basic KYC (Optional for Test Mode)
- You can SKIP full KYC for test mode
- Just fill basic business details (can be dummy for hackathon)

## Step 3: Get Test Mode API Keys
1. After login, go to **Dashboard**
2. On left sidebar, click **Settings** → **API Keys**
3. **Make sure you're in TEST MODE** (toggle at top)
4. Click **"Generate Test Key"** (if not already generated)
5. You'll see:
   - **Key ID**: `rzp_test_XXXXXXXXXXXX`
   - **Key Secret**: `YYYYYYYYYYYY` (click "eye" icon to reveal)

## Step 4: Add to Your Project
1. Open `backend/.env` file
2. Replace these lines:
   ```env
   RAZORPAY_KEY_ID="rzp_test_XXXXXXXXXXXX"
   RAZORPAY_KEY_SECRET="YYYYYYYYYYYY"
   ```
3. **Restart your backend server!**

## Step 5: Test Payment
1. Go to http://localhost:3000
2. Login → Book appointment
3. Click "Proceed to Payment"
4. Razorpay checkout will open
5. Use **test card** (provided by Razorpay):
   - Card: `4111 1111 1111 1111`
   - CVV: Any 3 digits (e.g., `123`)
   - Expiry: Any future date (e.g., `12/25`)
   - Name: Any name

## Test Mode Features
✅ **FREE forever** - No charges for test transactions  
✅ **Unlimited test payments** - No limits  
✅ **All payment methods** - UPI, Cards, Net Banking  
✅ **Instant approval** - No real money involved  
✅ **Perfect for demos** - Judges will see real Razorpay UI

## Important Notes
- **Never share Key Secret publicly!** (already in .gitignore)
- **Test mode** transactions are not real money
- **Production mode** requires full KYC and business verification
- For hackathon demo, test mode is perfect!

## Troubleshooting
**Problem**: "Razorpay keys not found"  
**Solution**: Make sure .env file has correct keys and restart backend

**Problem**: Payment not processing  
**Solution**: Check browser console for errors, ensure backend is running

**Problem**: Razorpay modal not opening  
**Solution**: Check if Razorpay script loaded (see network tab)

---

**Need help?** Check Razorpay docs: https://razorpay.com/docs/
