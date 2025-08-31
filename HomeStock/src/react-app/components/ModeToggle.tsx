import { useMode } from '@/react-app/hooks/useMode';
import { User, Users } from 'lucide-react';

export default function ModeToggle() {
  const { setMode, isPersonalMode, isHouseholdMode } = useMode();

  return (
    <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
      <button
        onClick={() => setMode('personal')}
        className={`flex items-center space-x-2 py-2 px-4 rounded-md text-sm font-medium transition-all ${
          isPersonalMode
            ? 'bg-white text-gray-900 shadow-sm'
            : 'text-gray-600 hover:text-gray-900'
        }`}
      >
        <User className="h-4 w-4" />
        <span>Personal</span>
      </button>
      <button
        onClick={() => setMode('household')}
        className={`flex items-center space-x-2 py-2 px-4 rounded-md text-sm font-medium transition-all ${
          isHouseholdMode
            ? 'bg-white text-gray-900 shadow-sm'
            : 'text-gray-600 hover:text-gray-900'
        }`}
      >
        <Users className="h-4 w-4" />
        <span>Household</span>
      </button>
    </div>
  );
}
