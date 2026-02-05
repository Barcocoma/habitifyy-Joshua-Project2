
import React, { useState } from 'react';
import { X, AlertCircle, Check } from 'lucide-react';

interface FitbitAuthModalProps {
  onClose: () => void;
  onAuthorize: (data: {
    height: string;
    weight: string;
    permissions: {
      activity: boolean;
      sleep: boolean;
      heartRate: boolean;
      weight: boolean;
      profile: boolean;
    };
  }) => void;
}

const FitbitAuthModal: React.FC<FitbitAuthModalProps> = ({ onClose, onAuthorize }) => {
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [permissions, setPermissions] = useState({
    activity: false,
    sleep: false,
    heartRate: false,
    weight: false,
    profile: false,
  });

  const [errors, setErrors] = useState({
    height: '',
    weight: '',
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
    setErrors({ height: '', weight: '', permissions: '' });

    // Validate height
    if (!height.trim()) {
      setErrors(prev => ({ ...prev, height: 'Height is required' }));
      return;
    }
    const heightNum = parseFloat(height);
    if (isNaN(heightNum) || heightNum <= 0 || heightNum > 300) {
      setErrors(prev => ({ ...prev, height: 'Please enter a valid height (1-300 cm)' }));
      return;
    }

    // Validate weight
    if (!weight.trim()) {
      setErrors(prev => ({ ...prev, weight: 'Weight is required' }));
      return;
    }
    const weightNum = parseFloat(weight);
    if (isNaN(weightNum) || weightNum <= 0 || weightNum > 500) {
      setErrors(prev => ({ ...prev, weight: 'Please enter a valid weight (1-500 kg)' }));
      return;
    }

    // Validate at least one permission is selected
    const hasPermission = Object.values(permissions).some(p => p);
    if (!hasPermission) {
      setErrors(prev => ({ ...prev, permissions: 'Please select at least one data permission' }));
      return;
    }

    // Submit
    onAuthorize({
      height,
      weight,
      permissions
    });
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-[#121212] border border-gray-800 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="flex items-center justify-between p-4 border-b border-gray-800 bg-[#1a1a1a]">
          <div className="flex items-center space-x-3">
            <img 
              src="https://upload.wikimedia.org/wikipedia/commons/e/e0/Fitbit_logo.svg" 
              className="w-6 h-6" 
              alt="Fitbit" 
            />
            <h3 className="text-sm font-black uppercase tracking-widest text-white">Fitbit Authorization</h3>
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
                  To sync your Fitbit data, we need your permission to access certain information. 
                  All data is securely stored and never shared with third parties.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-300 uppercase tracking-widest mb-2">
                Personal Information
              </label>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <input
                    type="number"
                    placeholder="Height (cm)"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    className={`w-full bg-[#1a1a1a] border rounded-lg p-3 text-sm outline-none text-white placeholder-gray-600 ${
                      errors.height ? 'border-red-500' : 'border-gray-800 focus:border-[#3b66d4]'
                    }`}
                  />
                  {errors.height && (
                    <p className="text-xs text-red-500 mt-1">{errors.height}</p>
                  )}
                </div>
                <div>
                  <input
                    type="number"
                    placeholder="Weight (kg)"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    className={`w-full bg-[#1a1a1a] border rounded-lg p-3 text-sm outline-none text-white placeholder-gray-600 ${
                      errors.weight ? 'border-red-500' : 'border-gray-800 focus:border-[#3b66d4]'
                    }`}
                  />
                  {errors.weight && (
                    <p className="text-xs text-red-500 mt-1">{errors.weight}</p>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-300 uppercase tracking-widest mb-3">
                Data Permissions
              </label>
              <div className="space-y-2">
                {[
                  { key: 'activity', label: 'Activity Data', desc: 'Steps, distance, calories burned' },
                  { key: 'sleep', label: 'Sleep Data', desc: 'Sleep duration and quality' },
                  { key: 'heartRate', label: 'Heart Rate Data', desc: 'Heart rate zones and resting HR' },
                  { key: 'weight', label: 'Weight Data', desc: 'Body weight and BMI tracking' },
                  { key: 'profile', label: 'Profile Data', desc: 'Basic profile information' },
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
            className="px-6 py-2.5 rounded-lg text-sm font-bold bg-[#3b66d4] text-white hover:bg-[#4d79e9] transition-all shadow-lg shadow-blue-900/20"
          >
            Authorize Fitbit
          </button>
        </div>
      </div>
    </div>
  );
};

export default FitbitAuthModal;

