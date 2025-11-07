'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '../../lib/api';
import { isAuthenticated } from '../../lib/auth';

export default function BookAppointmentPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    specialty: '',
    doctorId: '',
    datetime: '',
    mode: 'video'
  });

  useEffect(() => {
    if (typeof window !== 'undefined' && !isAuthenticated()) {
      router.push('/login');
      return;
    }
  }, []);

  useEffect(() => {
    if (formData.specialty) {
      fetchDoctors(formData.specialty);
    }
  }, [formData.specialty]);

  const fetchDoctors = async (specialty: string) => {
    try {
      const res = await api.get(`/doctors?specialty=${specialty}&limit=10`);
      setDoctors(res.data.doctors);
    } catch (err) {
      console.error('Failed to fetch doctors:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Create appointment
      const res = await api.post('/appointments', {
        doctorId: formData.doctorId,
        specialty: formData.specialty,
        datetime: new Date(formData.datetime).toISOString()
      });

      const appointmentId = res.data.appointment.id;

      // Redirect to payment
      router.push(`/appointment/${appointmentId}/pay`);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create appointment');
      setLoading(false);
    }
  };

  const specialties = [
    'General Medicine',
    'Cardiology',
    'Dermatology',
    'Psychiatry',
    'Pediatrics',
    'Orthopedics',
    'Neurology'
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-xl shadow-lg p-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Book an Appointment</h1>
            <p className="mt-2 text-gray-600">
              Fill in the details below to schedule your consultation
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Specialty */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Specialty <span className="text-red-500">*</span>
              </label>
              <select
                required
                value={formData.specialty}
                onChange={(e) => setFormData({ ...formData, specialty: e.target.value, doctorId: '' })}
                className="input-field"
              >
                <option value="">Select a specialty</option>
                {specialties.map(spec => (
                  <option key={spec} value={spec}>{spec}</option>
                ))}
              </select>
            </div>

            {/* Doctor */}
            {formData.specialty && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Doctor <span className="text-red-500">*</span>
                </label>
                {doctors.length === 0 ? (
                  <p className="text-gray-500 text-sm">No doctors available for this specialty</p>
                ) : (
                  <select
                    required
                    value={formData.doctorId}
                    onChange={(e) => setFormData({ ...formData, doctorId: e.target.value })}
                    className="input-field"
                  >
                    <option value="">Choose a doctor</option>
                    {doctors.map(doc => (
                      <option key={doc.id} value={doc.id}>
                        {doc.user.name} - ₹{doc.fee}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}

            {/* Consultation Mode */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Consultation Mode
              </label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, mode: 'video' })}
                  className={`p-4 border-2 rounded-lg text-left transition ${
                    formData.mode === 'video'
                      ? 'border-primary-600 bg-primary-50'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <div className="font-medium">Video Call</div>
                  <div className="text-sm text-gray-600">Face-to-face consultation</div>
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, mode: 'phone' })}
                  className={`p-4 border-2 rounded-lg text-left transition ${
                    formData.mode === 'phone'
                      ? 'border-primary-600 bg-primary-50'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <div className="font-medium">Phone Call</div>
                  <div className="text-sm text-gray-600">Audio only</div>
                </button>
              </div>
            </div>

            {/* Date & Time */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Preferred Date & Time <span className="text-red-500">*</span>
              </label>
              <input
                type="datetime-local"
                required
                value={formData.datetime}
                onChange={(e) => setFormData({ ...formData, datetime: e.target.value })}
                min={new Date().toISOString().slice(0, 16)}
                className="input-field"
              />
            </div>

            {/* Submit */}
            <div className="flex gap-4 pt-4">
              <button
                type="button"
                onClick={() => router.back()}
                className="flex-1 btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || !formData.doctorId || !formData.datetime}
                className="flex-1 btn-primary"
              >
                {loading ? 'Processing...' : 'Proceed to Payment'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
