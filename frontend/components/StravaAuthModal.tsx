
import React, { useState } from 'react';
import { X, AlertCircle, Check } from 'lucide-react';

interface StravaAuthModalProps {
  onClose: () => void;
  onAuthorize: (data: {
    permissions: {
      activity: boolean;
      profile: boolean;
      read: boolean;
      activityWrite: boolean;
    };
  }) => void;
}

const StravaAuthModal: React.FC<StravaAuthModalProps> = ({ onClose, onAuthorize }) => {
  const [permissions, setPermissions] = useState({
    activity: false,
    profile: false,
    read: false,
    activityWrite: false,
  });

  const [errors, setErrors] = useState({
    permissions: ''
  });

  const togglePermission = (key: keyof typeof permissions) => {
    setPermissions(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleSubmit = () => {
    // Reset errors
    setErrors({ permissions: '' });

    // Validate at least one permission is selected
    const hasPermission = Object.values(permissions).some(p => p);
    if (!hasPermission) {
      setErrors(prev => ({ ...prev, permissions: 'Please select at least one data permission' }));
      return;
    }

    // Submit
    onAuthorize({
      permissions
    });
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-[#121212] border border-gray-800 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="flex items-center justify-between p-4 border-b border-gray-800 bg-[#1a1a1a]">
          <div className="flex items-center space-x-3">
            <img 
              src="https://upload.wikimedia.org/wikipedia/commons/a/aa/Strava_Logo.svg" 
              className="w-6 h-6" 
              alt="Strava" 
            />
            <h3 className="text-sm font-black uppercase tracking-widest text-white">Strava Authorization</h3>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="bg-orange-500/10 border border-orange-500/30 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <AlertCircle className="text-orange-500 flex-shrink-0 mt-0.5" size={18} />
              <div className="flex-1">
                <p className="text-xs font-bold text-orange-400 mb-1">Permission Required</p>
                <p className="text-xs text-gray-400 leading-relaxed">
                  To sync your Strava data, we need your permission to access certain information. 
                  All data is securely stored and never shared with third parties.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-300 uppercase tracking-widest mb-3">
                Data Permissions
              </label>
              <div className="space-y-2">
                {[
                  { key: 'activity', label: 'Activity Data', desc: 'View your activities, routes, and segments' },
                  { key: 'profile', label: 'Profile Data', desc: 'Access your public profile information' },
                  { key: 'read', label: 'Read Access', desc: 'Read your activity data and statistics' },
                  { key: 'activityWrite', label: 'Activity Write', desc: 'Create and update activities (optional)' },
                ].map(({ key, label, desc }) => (
                  <label
                    key={key}
                    className="flex items-start space-x-3 p-3 bg-[#1a1a1a] border border-gray-800 rounded-lg cursor-pointer hover:border-[#3b66d4] transition-colors group"
                  >
                    <div className="relative flex-shrink-0 mt-0.5">
                      <input
                        type="checkbox"
                        checked={permissions[key as keyof typeof permissions]}
                        onChange={() => togglePermission(key as keyof typeof permissions)}
                        className="w-4 h-4 rounded bg-[#1a1a1a] border-gray-700 text-[#3b66d4] focus:ring-0 focus:ring-offset-0"
                      />
                      {permissions[key as keyof typeof permissions] && (
                        <Check size={12} className="absolute top-1 left-1 text-white pointer-events-none" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-bold text-white">{label}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
                    </div>
                  </label>
                ))}
              </div>
              {errors.permissions && (
                <p className="text-xs text-red-500 mt-2">{errors.permissions}</p>
              )}
            </div>
          </div>
        </div>

        <div className="p-4 bg-[#1a1a1a]/50 border-t border-gray-800 flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-lg text-sm font-bold bg-[#1a1a1a] hover:bg-[#252525] text-gray-100 transition-colors border border-gray-800"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="px-6 py-2.5 rounded-lg text-sm font-bold bg-[#fc5200] text-white hover:bg-[#ff6b2e] transition-all shadow-lg shadow-orange-900/20"
          >
            Authorize Strava
          </button>
        </div>
      </div>
    </div>
  );
};

export default StravaAuthModal;

