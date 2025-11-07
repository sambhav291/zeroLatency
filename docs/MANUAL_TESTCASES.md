# Manual Test Cases - TeleCare Platform

## Test Case 1: User Registration & Login

**Objective**: Verify user can sign up and log in successfully.

**Steps**:
1. Navigate to `/login`
2. Click "Sign Up" tab
3. Enter email: `patient@test.com`, password: `Test@123`, name: `John Doe`
4. Click "Sign Up" button
5. Verify redirect to dashboard
6. Log out
7. Log in with same credentials

**Expected Result**:
- User is registered and can log in
- Dashboard shows "Welcome, John Doe"
- JWT token stored in localStorage/cookies

**Status**: ☐ Pass ☐ Fail

---

## Test Case 2: Browse Doctors by Specialty

**Objective**: Patient can filter doctors by specialty.

**Steps**:
1. Login as patient
2. Navigate to `/doctors`
3. Select specialty: "Cardiology"
4. Verify list updates to show only cardiologists
5. Check doctor cards display: name, specialty, fee, next available slot

**Expected Result**:
- Only doctors with specialty "Cardiology" are shown
- Each card has "Book Appointment" button

**Status**: ☐ Pass ☐ Fail

---

## Test Case 3: Book Appointment

**Objective**: Patient can book an appointment with a doctor.

**Steps**:
1. Login as patient
2. Navigate to `/book`
3. Fill form:
   - Specialty: "Dermatology"
   - Preferred mode: "Video"
   - Date & time: Select available slot
4. Click "Proceed to Payment"
5. Verify appointment summary shown

**Expected Result**:
- Form validates required fields
- Redirects to payment page
- Appointment created with status "booked"

**Status**: ☐ Pass ☐ Fail

---

## Test Case 4: Payment Flow

**Objective**: Patient can complete payment for appointment.

**Steps**:
1. After booking, on payment page
2. Click "Pay Now" (test mode)
3. Simulate successful payment
4. Verify confirmation message
5. Check appointment status updated to "paid"
6. Verify redirect to dashboard with appointment listed

**Expected Result**:
- Payment processed (test mode)
- Appointment status = "paid"
- Confirmation email/notification (if implemented)

**Status**: ☐ Pass ☐ Fail

---

## Test Case 5: Join Consultation Room

**Objective**: Patient and doctor can join the same video consultation.

**Steps**:
1. Login as patient
2. Navigate to `/dashboard`
3. Click "Join Consultation" for upcoming appointment
4. Verify video room loads
5. In separate browser/incognito, login as doctor
6. Doctor joins same consultation
7. Verify both users see video feeds

**Expected Result**:
- Video room (Daily.co) loads successfully
- Both patient and doctor connected
- Chat panel visible

**Status**: ☐ Pass ☐ Fail

---

## Test Case 6: Real-time Chat During Consultation

**Objective**: Users can send messages in consultation room.

**Steps**:
1. Both patient and doctor in consultation room
2. Patient types message: "Hello Doctor"
3. Verify doctor sees message in real-time
4. Doctor replies: "Hi, how can I help?"
5. Verify patient sees reply

**Expected Result**:
- Messages appear instantly
- Sender and timestamp visible
- No message loss

**Status**: ☐ Pass ☐ Fail

---

## Test Case 7: Live Transcription (Mock)

**Objective**: Transcription panel displays text during consultation.

**Steps**:
1. In consultation room
2. Verify transcription panel visible
3. If mock: check placeholder text appears
4. If real: speak and verify words transcribed

**Expected Result**:
- Transcription panel shows live or mock text
- Text updates as conversation progresses

**Status**: ☐ Pass ☐ Fail

---

## Test Case 8: End Consultation & Save Notes

**Objective**: Doctor can end consultation and save notes.

**Steps**:
1. In consultation room as doctor
2. Click "End Consultation"
3. Add notes: "Patient has mild fever, prescribed rest"
4. Click "Save & Close"
5. Verify consultation status = "completed"
6. Check patient's history shows saved notes

**Expected Result**:
- Consultation ends
- Notes saved to database
- Patient can view notes in history

**Status**: ☐ Pass ☐ Fail

---

## Test Case 9: View Appointment History

**Objective**: Patient can view past consultations.

**Steps**:
1. Login as patient
2. Navigate to `/dashboard` or `/history`
3. Verify list of completed appointments
4. Click on a past appointment
5. View transcript and notes

**Expected Result**:
- All completed appointments listed
- Details include: date, doctor, specialty, notes, transcript

**Status**: ☐ Pass ☐ Fail

---

## Test Case 10: Responsive UI (Mobile)

**Objective**: App works on mobile devices.

**Steps**:
1. Open app on mobile browser or use browser dev tools (mobile view)
2. Navigate through: Landing → Login → Dashboard → Book → Consultation
3. Verify all pages render correctly
4. Check touch interactions work

**Expected Result**:
- UI adapts to mobile screen
- No horizontal scroll
- Buttons/forms accessible

**Status**: ☐ Pass ☐ Fail

---

## Test Case 11: Error Handling - Invalid Login

**Objective**: System handles incorrect credentials gracefully.

**Steps**:
1. Navigate to `/login`
2. Enter email: `wrong@test.com`, password: `wrong`
3. Click "Login"

**Expected Result**:
- Error message: "Invalid email or password"
- No crash, user stays on login page

**Status**: ☐ Pass ☐ Fail

---

## Test Case 12: Backend API - Create Appointment

**Objective**: API endpoint creates appointment correctly.

**Steps**:
1. Use Postman/curl to POST `/api/appointments`
2. Body:
   ```json
   {
     "patientId": "uuid-123",
     "doctorId": "uuid-456",
     "specialty": "General",
     "datetime": "2025-11-10T10:00:00Z"
   }
   ```
3. Verify response: 201 Created with appointment object

**Expected Result**:
- Appointment created in database
- Response includes `id`, `status: "booked"`

**Status**: ☐ Pass ☐ Fail

---

## Summary

| Total Cases | Passed | Failed | Blocked |
|-------------|--------|--------|---------|
| 12          | -      | -      | -       |

**Tested By**: _________________  
**Date**: _________________  
**Environment**: Local / Staging / Production
