import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getInitials, getAvatarColor } from '../utils/fileHelpers';

const UserPanel: React.FC = () => {
  const { currentUser, logout } = useAuth();

  if (!currentUser) return null;

  return (
    <div className="flex items-center justify-between p-4 bg-white border-b border-gray-200">
      <div className="flex items-center space-x-3">
        {/* Avatar */}
        {currentUser.avatarUrl ? (
          <img
            src={currentUser.avatarUrl}
            alt={currentUser.username}
            className="w-10 h-10 rounded-full object-cover"
          />
        ) : (
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold ${getAvatarColor(
              currentUser.username
            )}`}
          >
            {getInitials(currentUser.username)}
          </div>
        )}

        {/* Username */}
        <div>
          <h3 className="font-semibold text-gray-900">{currentUser.username}</h3>
          <p className="text-xs text-green-600">● Online</p>
        </div>
      </div>

      {/* Logout button */}
      <button
        onClick={logout}
        className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
        title="Logout"
      >
        Logout
      </button>
    </div>
  );
};

export default UserPanel;
