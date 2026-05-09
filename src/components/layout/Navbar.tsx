import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../lib/AuthContext';
import { Users, Plus, User as UserIcon, LogOut, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Navbar() {
  const { user, profile, logout, signIn } = useAuth();
  const [isOpen, setIsOpen] = React.useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-natural-bg/80 backdrop-blur-md border-b border-natural-border/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="bg-sage w-10 h-10 rounded-xl flex items-center justify-center text-white group-hover:rotate-6 transition-transform shadow-sm">
              <Users className="w-6 h-6" />
            </div>
            <span className="text-2xl font-serif font-semibold text-natural-heading tracking-tight">Gather</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {user ? (
              <>
                <Link to="/dashboard" className="text-sm font-medium text-natural-muted hover:text-olive transition-colors active-tab">Discover</Link>
                <Link to="/create-activity" className="inline-flex items-center gap-2 px-5 py-2.5 bg-olive text-natural-bg rounded-full text-sm font-medium hover:bg-olive-dark transition-all shadow-sm">
                  <Plus className="w-4 h-4" />
                  Create Event
                </Link>
                <Link to="/profile" className="text-sm font-medium text-natural-muted hover:text-olive transition-colors">Profile</Link>
                <button onClick={handleLogout} className="p-2 text-natural-muted hover:text-red-500 transition-colors">
                  <LogOut className="w-5 h-5" />
                </button>
              </>
            ) : (
              <button 
                onClick={signIn}
                className="px-6 py-2 bg-olive text-natural-bg rounded-full text-sm font-medium hover:bg-olive-dark transition-all shadow-sm"
              >
                Sign In
              </button>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-b border-gray-100 overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-2">
              {user ? (
                <>
                  <Link 
                    to="/dashboard" 
                    onClick={() => setIsOpen(false)}
                    className="block px-4 py-3 rounded-xl text-base font-medium text-gray-600 hover:bg-indigo-50 hover:text-indigo-600 transition-all"
                  >
                    Dashboard
                  </Link>
                  <Link 
                    to="/create-activity" 
                    onClick={() => setIsOpen(false)}
                    className="block px-4 py-3 rounded-xl text-base font-medium text-gray-600 hover:bg-indigo-50 hover:text-indigo-600 transition-all"
                  >
                    Create Activity
                  </Link>
                  <Link 
                    to="/profile" 
                    onClick={() => setIsOpen(false)}
                    className="block px-4 py-3 rounded-xl text-base font-medium text-gray-600 hover:bg-indigo-50 hover:text-indigo-600 transition-all"
                  >
                    Profile
                  </Link>
                  <button 
                    onClick={() => { handleLogout(); setIsOpen(false); }}
                    className="w-full text-left px-4 py-3 rounded-xl text-base font-medium text-red-600 hover:bg-red-50 transition-all"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <button 
                  onClick={() => { signIn(); setIsOpen(false); }}
                  className="w-full px-4 py-3 bg-indigo-600 text-white rounded-xl text-base font-semibold hover:bg-indigo-700 transition-all"
                >
                  Sign In
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
