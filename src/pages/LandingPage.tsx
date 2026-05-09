import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';
import { motion } from 'motion/react';
import { MapPin, Calendar, Users as UsersIcon, Trophy, Coffee, Flame, Heart, Share2, Zap } from 'lucide-react';

export default function LandingPage() {
  const { user, signIn } = useAuth();
  const navigate = useNavigate();

  const handleStart = () => {
    if (user) {
      navigate('/dashboard');
    } else {
      signIn();
    }
  };

  const features = [
    {
      icon: <UsersIcon className="w-6 h-6 text-orange-500" />,
      title: "Quick Squads",
      desc: "Assemble your group in seconds for sports, games, or catch-ups."
    },
    {
      icon: <Share2 className="w-6 h-6 text-blue-500" />,
      title: "Easy Sharing",
      desc: "Share a simple link. No more messy group chats to coordinate."
    },
    {
      icon: <Flame className="w-6 h-6 text-red-500" />,
      title: "Real-time RSVPs",
      desc: "See who's in and who's out instantly. No guesswork."
    }
  ];

  const activityTypes = [
    { icon: <Trophy />, name: 'Sports', color: 'bg-orange-100 text-orange-600' },
    { icon: <Coffee />, name: 'Meetups', color: 'bg-blue-100 text-blue-600' },
    { icon: <Zap />, name: 'gaming', color: 'bg-purple-100 text-purple-600' },
    { icon: <Heart />, name: 'Social', color: 'bg-pink-100 text-pink-600' }
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-24 sm:pt-20 sm:pb-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="text-5xl sm:text-7xl font-black tracking-tight text-gray-900 mb-8 leading-[1.1]">
                Less <span className="text-indigo-600">group-chat</span> chaos.<br />
                More <span className="text-indigo-600">real-life</span> sessions.
              </h1>
              <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
                SquadUp is the simplest way to organize sports sessions, casual meetups, and board game nights with friends.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={handleStart}
                  className="px-8 py-4 bg-indigo-600 text-white rounded-2xl text-lg font-bold hover:bg-indigo-700 transition-all hover:scale-105 shadow-xl shadow-indigo-200"
                >
                  Start Your Squad
                </button>
                <Link
                  to="/dashboard"
                  className="px-8 py-4 bg-white text-gray-900 border-2 border-gray-100 rounded-2xl text-lg font-bold hover:bg-gray-50 transition-all"
                >
                  Browse Activities
                </Link>
              </div>
            </motion.div>
          </div>

          {/* Visual Showcase */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="mt-20 relative mx-auto max-w-5xl"
          >
            <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden aspect-[16/9] relative">
              <img 
                src="https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&q=80&w=2069" 
                alt="Friends having fun" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-8 sm:p-12">
                <div className="text-white">
                  <div className="flex items-center gap-2 mb-4">
                    <span className="px-3 py-1 bg-indigo-500 rounded-full text-xs font-bold uppercase tracking-widest">Active Now</span>
                    <span className="text-gray-200 text-sm font-medium">Saturday Morning Football</span>
                  </div>
                  <div className="flex gap-4">
                    <div className="flex items-center gap-1.5 backdrop-blur-md bg-white/20 px-4 py-2 rounded-xl">
                      <UsersIcon className="w-4 h-4" />
                      <span className="font-bold">12/14 Joined</span>
                    </div>
                    <div className="flex items-center gap-1.5 backdrop-blur-md bg-white/20 px-4 py-2 rounded-xl">
                      <MapPin className="w-4 h-4" />
                      <span className="font-bold">West Park</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Abstract shapes for landing feel */}
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-96 h-96 bg-indigo-50 rounded-full blur-3xl opacity-50 -z-10"></div>
        <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-50 rounded-full blur-3xl opacity-50 -z-10"></div>
      </section>

      {/* Social proof / Categories */}
      <section className="py-20 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {activityTypes.map((type) => (
              <div key={type.name} className={`${type.color} p-6 rounded-3xl flex flex-col items-center justify-center gap-3 transition-transform hover:scale-105 cursor-default`}>
                <div className="p-3 bg-white/50 rounded-2xl">
                  {React.cloneElement(type.icon as React.ReactElement, { className: 'w-8 h-8' })}
                </div>
                <span className="text-lg font-bold capitalize">{type.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 max-w-7xl mx-auto px-4">
        <div className="grid md:grid-cols-3 gap-12">
          {features.map((f, i) => (
            <motion.div 
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="bg-white p-8 rounded-3xl border border-gray-50 shadow-sm"
            >
              <div className="mb-6">{f.icon}</div>
              <h3 className="text-xl font-bold mb-3">{f.title}</h3>
              <p className="text-gray-500 leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
