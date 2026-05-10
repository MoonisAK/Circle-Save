import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, UserPlus, Check, AlertCircle } from 'lucide-react';
import { useGroups } from '@/hooks/useGroups';

export default function JoinGroup() {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { joinGroup } = useGroups();
  const navigate = useNavigate();

  const handleJoin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!code.trim() || code.trim().length < 4) {
      setError('Please enter a valid invite code');
      return;
    }

    setLoading(true);
    try {
      const result = await joinGroup(code.trim());
      
      if (result.success) {
        setCode('');
        setSuccess(`You joined "${result.groupName}"!`);
        setTimeout(() => navigate('/groups/list'), 2000);
      } else {
        setError(result.error || 'Failed to join group.');
      }
    } catch (err) {
      console.error('Join error:', err);
      setError(err.message || 'An unexpected error occurred while joining.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <button onClick={() => navigate(-1)} className="btn-ghost mb-4">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <h1 className="text-2xl sm:text-3xl font-bold text-text-primary mb-2">Join a Circle</h1>
        <p className="text-text-secondary mb-6">Enter the invite code shared by the group creator</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card-static p-6 sm:p-8"
      >
        {error && (
          <div className="flex items-center gap-2 bg-error-light text-error text-sm px-4 py-3 rounded-xl mb-6 font-medium">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {error}
          </div>
        )}

        {success && (
          <div className="flex items-center gap-2 bg-green-50 text-green-700 text-sm px-4 py-3 rounded-xl mb-6 font-medium">
            <Check className="w-4 h-4 flex-shrink-0" />
            {success}
          </div>
        )}

        <form onSubmit={handleJoin} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-text-primary mb-2">Invite Code</label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="e.g., AB12CD34"
              maxLength={8}
              className="input-field text-center text-xl font-mono tracking-widest uppercase"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !!success}
            className="btn-primary w-full py-3 text-base disabled:opacity-50"
          >
            {loading ? (
              <span className="flex items-center gap-2 justify-center">
                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Joining...
              </span>
            ) : (
              <span className="flex items-center gap-2 justify-center">
                <UserPlus className="w-4 h-4" /> Join Circle
              </span>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
