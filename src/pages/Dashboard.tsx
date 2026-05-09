import React, { useEffect, useState } from 'react';
import { collection, query, where, orderBy, onSnapshot, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Activity, ActivityType } from '../types';
import ActivityCard from '../components/ActivityCard';
import { Search, Filter, Plus, Trophy, Coffee, Flame, Zap, Dumbbell, Gamepad2, Map as MapIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export default function Dashboard() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<ActivityType | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    // Get all public activities, sorted by date
    const activitiesRef = collection(db, 'activities');
    const q = query(
      activitiesRef, 
      where('isPublic', '==', true),
      orderBy('date', 'asc'),
      limit(20)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedActivities = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Activity[];
      setActivities(fetchedActivities);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching activities:", error);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const filteredActivities = activities.filter(a => {
    const matchesType = activeFilter === 'all' || a.type === activeFilter;
    const matchesSearch = a.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         a.location.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  const filterOptions = [
    { id: 'all', label: 'All', icon: <Flame className="w-4 h-4" /> },
    { id: 'football', label: 'Football', icon: <Trophy className="w-4 h-4" /> },
    { id: 'basketball', label: 'Basketball', icon: <Trophy className="w-4 h-4" /> },
    { id: 'running', label: 'Running', icon: <Zap className="w-4 h-4" /> },
    { id: 'gym', label: 'Gym', icon: <Dumbbell className="w-4 h-4" /> },
    { id: 'coffee', label: 'Coffee', icon: <Coffee className="w-4 h-4" /> },
    { id: 'boardgames', label: 'Games', icon: <Gamepad2 className="w-4 h-4" /> },
    { id: 'hiking', label: 'Hiking', icon: <MapIcon className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <h1 className="text-3xl font-black text-gray-900 mb-2">Upcoming Sessions</h1>
          <p className="text-gray-500">Discover and join activities in your area.</p>
        </div>
        <Link 
          to="/create-activity"
          className="inline-flex items-center justify-center gap-2 px-6 py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 group"
        >
          <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
          Create New Activity
        </Link>
      </div>

      {/* Filters & Search */}
      <div className="space-y-6 mb-12">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input 
            type="text"
            placeholder="Search by session name or location..."
            className="w-full pl-12 pr-4 py-4 bg-white border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-4 no-scrollbar">
          {filterOptions.map((filter) => (
            <button
              key={filter.id}
              onClick={() => setActiveFilter(filter.id as any)}
              className={cn(
                "flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold transition-all whitespace-nowrap",
                activeFilter === filter.id 
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200" 
                  : "bg-white text-gray-600 border border-gray-100 hover:bg-gray-50"
              )}
            >
              {filter.icon}
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-gray-50 animate-pulse rounded-3xl h-80"></div>
          ))}
        </div>
      ) : filteredActivities.length > 0 ? (
        <motion.div 
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          <AnimatePresence mode="popLayout">
            {filteredActivities.map((activity) => (
              <motion.div
                key={activity.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
              >
                <ActivityCard activity={activity} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-100">
          <div className="bg-white p-4 rounded-2xl inline-block mb-4 shadow-sm">
            <Search className="w-10 h-10 text-gray-300" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No activities found</h3>
          <p className="text-gray-500 mb-8">Try adjusting your search or filters to find what you're looking for.</p>
          <button 
            onClick={() => { setActiveFilter('all'); setSearchQuery(''); }}
            className="text-indigo-600 font-bold hover:underline"
          >
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
}
