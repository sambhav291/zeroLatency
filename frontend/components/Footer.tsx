import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">T</span>
              </div>
              <span className="text-xl font-bold text-white">TeleCare</span>
            </div>
            <p className="text-sm max-w-md">
              Connecting patients with healthcare professionals through secure video consultations, 
              real-time chat, and AI-powered transcription services.
            </p>
            <p className="text-xs text-gray-500 mt-4">
              © 2025 TeleCare. Demo project for VEERSA hackathon.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/" className="hover:text-primary-400 transition">Home</Link></li>
              <li><Link href="/doctors" className="hover:text-primary-400 transition">Find Doctors</Link></li>
              <li><Link href="/book" className="hover:text-primary-400 transition">Book Appointment</Link></li>
              <li><Link href="/dashboard" className="hover:text-primary-400 transition">Dashboard</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-white font-semibold mb-4">Legal</h3>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-primary-400 transition">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-primary-400 transition">Terms of Service</a></li>
              <li><a href="#" className="hover:text-primary-400 transition">HIPAA Compliance</a></li>
            </ul>
            <p className="text-xs text-gray-500 mt-4">
              ⚠️ This is a prototype. Do not use real PHI (Protected Health Information).
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
