import Link from 'next/link';

interface DoctorCardProps {
  doctor: {
    id: string;
    specialty: string;
    bio: string;
    fee: number;
    user: {
      name: string;
      email: string;
    };
    distance?: number | null;
  };
}

export default function DoctorCard({ doctor }: DoctorCardProps) {
  return (
    <div className="card group">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-4">
          {/* Avatar */}
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
            <span className="text-2xl font-bold text-primary-600">
              {doctor.user.name.charAt(0)}
            </span>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold text-gray-900 group-hover:text-primary-600 transition">
              {doctor.user.name}
            </h3>
            <p className="text-sm text-gray-600">{doctor.specialty}</p>
          </div>
        </div>
        
        {doctor.distance && (
          <span className="text-xs text-gray-500">
            {doctor.distance.toFixed(1)} km away
          </span>
        )}
      </div>

      <p className="text-sm text-gray-700 mb-4 line-clamp-2">
        {doctor.bio || 'Experienced medical professional dedicated to patient care.'}
      </p>

      <div className="flex items-center justify-between">
        <div className="text-lg font-bold text-primary-600">
          ₹{doctor.fee}
          <span className="text-sm font-normal text-gray-500"> / session</span>
        </div>
        
        <Link 
          href={`/doctors/${doctor.id}`}
          className="btn-secondary text-sm px-4 py-2"
        >
          View Profile
        </Link>
      </div>
    </div>
  );
}
