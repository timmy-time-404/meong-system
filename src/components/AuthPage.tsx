import { useState } from 'react';
import { useAuth } from './AuthContext';
import { LogIn, UserPlus, AlertCircle } from 'lucide-react';

export function AuthPage() {
  const [isSignUp, setIsSignUp] = useState(false);
  
  // UBAH 1: Gunakan 'identifier' bukan 'email' agar lebih umum
  const [identifier, setIdentifier] = useState(''); 
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('employee');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { signIn, signUp } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isSignUp) {
        // Kalau Sign Up, tetap butuh email valid (manual)
        await signUp(identifier, password, name, role);
      } else {
        // UBAH 2: LOGIKA OID MAGIC
        // Cek apakah input tidak punya '@' (artinya Short ID)
        let finalEmail = identifier.trim();
        if (!finalEmail.includes('@')) {
          finalEmail = `${finalEmail}@meong.system`;
        }
        
        // Login menggunakan email hasil modifikasi
        await signIn(finalEmail, password);
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
      console.error('Auth error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-[#9a4a1d] flex items-center justify-center mx-auto mb-4 shadow-lg">
            <span className="text-white text-2xl">M</span>
          </div>
          <h1 className="text-neutral-900 mb-2">MEONG HRIS</h1>
          <p className="text-sm text-neutral-500">
            {isSignUp ? 'Create your account' : 'Sign in to your account'}
          </p>
        </div>

        {/* Auth Form */}
        <div className="bg-white rounded-2xl border border-neutral-200 p-8 shadow-md">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-4 rounded-lg bg-red-50 border border-red-200 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" strokeWidth={1.5} />
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            {isSignUp && (
              <>
                <div>
                  <label className="block text-sm text-neutral-900 mb-2">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-neutral-200 focus:border-[#9a4a1d] focus:outline-none focus:ring-2 focus:ring-[#9a4a1d]/10 transition-all"
                    placeholder="Enter your name"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm text-neutral-900 mb-2">Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-neutral-200 focus:border-[#9a4a1d] focus:outline-none focus:ring-2 focus:ring-[#9a4a1d]/10 transition-all"
                  >
                    <option value="employee">Employee</option>
                    <option value="manager">Manager</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>
              </>
            )}

            {/* INPUT IDENTIFIER (ID / EMAIL) */}
            <div>
              <label className="block text-sm text-neutral-900 mb-2">
                {isSignUp ? "Email Address" : "Employee ID / Email"}
              </label>
              <input
                type="text" // UBAH 3: GANTI KE TEXT AGAR BISA INPUT ANGKA SAJA
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-neutral-200 focus:border-[#9a4a1d] focus:outline-none focus:ring-2 focus:ring-[#9a4a1d]/10 transition-all"
                placeholder={isSignUp ? "your.email@company.com" : "Ex: 250979"}
                required
              />
            </div>

            <div>
              <label className="block text-sm text-neutral-900 mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-neutral-200 focus:border-[#9a4a1d] focus:outline-none focus:ring-2 focus:ring-[#9a4a1d]/10 transition-all"
                placeholder="••••••••"
                required
                minLength={6}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-3 rounded-lg bg-[#9a4a1d] text-white hover:bg-[#9a4a1d]/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm flex items-center justify-center gap-2"
            >
              {loading ? (
                <span>Processing...</span>
              ) : (
                <>
                  {isSignUp ? <UserPlus className="w-5 h-5" strokeWidth={1.5} /> : <LogIn className="w-5 h-5" strokeWidth={1.5} />}
                  <span>{isSignUp ? 'Create Account' : 'Sign In'}</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => {
                setIsSignUp(!isSignUp);
                setError('');
              }}
              className="text-sm text-neutral-600 hover:text-neutral-900 transition-colors"
            >
              {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
            </button>
          </div>
        </div>

        {/* Demo Credentials */}
        <div className="mt-6 p-4 rounded-lg bg-[#b3a66b]/10 border border-[#b3a66b]/20">
          <p className="text-xs text-neutral-600 text-center mb-2">Demo Account</p>
          <p className="text-xs text-neutral-500 text-center">
            ID: 230527 | Password: meongmms
          </p>
        </div>
      </div>
    </div>
  );
}