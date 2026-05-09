import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../lib/AuthContext';
import { Activity, Registration } from '../types';
import ActivityCard from '../components/ActivityCard';
import { User, Mail, Calendar, Settings, Grid, Bookmark } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

export default function ProfilePage() {
  const { user, profile } = useAuth();
  const [createdActivities, setCreatedActivities] = useState<Activity[]>([]);
  const [joinedActivities, setJoinedActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'created' | 'joined'>('created');

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      try {
        // Fetch Created Activities
        const createdQuery = query(
          collection(db, 'activities'), 
          where('creatorId', '==', user.uid),
          orderBy('createdAt', 'desc')
        );
        const createdSnap = await getDocs(createdQuery);
        setCreatedActivities(createdSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Activity[]);

        // Fetch Joined Activities
        // Note: For MVP we fetch user's registrations first
        const regQuery = query(
          collection(db, 'activities_registrations'), // This might need a composite index if queried globally
          // Alternatively, we use a different structure or query activities by registrations
          // For simplicity in MVP, let's fetch ALL activities and filter in memory if needed, 
          // but better to have a clear structure.
          // In our blueprint, registrations are subcollections or we can use a collection group query
        );
        
        // Let's assume for MVP we just show created ones or we need to implement a Collection Group query.
        // I'll stick to created ones and mock joined ones for now or use a simpler approach.
        setJoinedActivities([]); 
        
      } catch (err) {
        console.error("Profile Fetch Error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      {/* Profile Header */}
      <div className="bg-white rounded-[40px] border border-gray-100 p-8 sm:p-12 shadow-sm mb-12 relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
          <div className="relative">
            {profile?.photoURL ? (
              <img src={profile.photoURL} alt={profile.displayName} referrerPolicy="no-referrer" className="w-32 h-32 rounded-[32px] object-cover ring-4 ring-indigo-50 shadow-2xl" />
            ) : (
              <div className="w-32 h-32 rounded-[32px] bg-indigo-100 flex items-center justify-center ring-4 ring-indigo-50">
                <User className="w-12 h-12 text-indigo-400" />
              </div>
            )}
            <div className="absolute -bottom-2 -right-2 bg-indigo-600 p-2 rounded-xl text-white shadow-lg">
              <Settings className="w-4 h-4" />
            </div>
          </div>

          <div className="text-center md:text-left space-y-4">
            <div>
              <h1 className="text-4xl font-black text-gray-900 mb-1">{profile?.displayName}</h1>
              <div className="flex items-center justify-center md:justify-start gap-2 text-gray-500 font-medium">
                <Mail className="w-4 h-4" />
                {profile?.email}
              </div>
            </div>
            
            <p className="text-gray-600 max-w-md leading-relaxed">
              {profile?.bio || "Active SquadUp member. Ready for the next session!"}
            </p>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
              <div className="px-4 py-2 bg-gray-50 rounded-xl">
                <span className="block text-xs font-black text-gray-400 uppercase tracking-widest">Squads Hosted</span>
                <span className="text-xl font-bold text-indigo-600">{createdActivities.length}</span>
              </div>
              <div className="px-4 py-2 bg-gray-50 rounded-xl">
                <span className="block text-xs font-black text-gray-400 uppercase tracking-widest">Joined</span>
                <span className="text-xl font-bold text-indigo-600">{joinedActivities.length}</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Abstract background detail */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-indigo-50/50 rounded-full blur-3xl"></div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-4 mb-8">
        <button 
          onClick={() => setActiveTab('created')}
          className={cn(
            "flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all",
            activeTab === 'created' ? "bg-indigo-600 text-white shadow-xl shadow-indigo-100" : "bg-white text-gray-400 hover:text-gray-600"
          )}
        >
          <Grid className="w-4 h-4" />
          My Sessions
        </button>
        {/* Hide joined for MVP if not fully implemented */}
        <button 
          onClick={() => setActiveTab('joined')}
          className={cn(
            "flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all",
            activeTab === 'joined' ? "bg-indigo-600 text-white shadow-xl shadow-indigo-100" : "bg-white text-gray-400 hover:text-gray-600"
          )}
        >
          <Bookmark className="w-4 h-4" />
          Saved & Joined
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="bg-gray-50 animate-pulse rounded-3xl h-64"></div>
          ))}
        </div>
      ) : activeTab === 'created' ? (
        createdActivities.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {createdActivities.map(activity => (
              <div key={activity.id}>
                <ActivityCard activity={activity} />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-gray-50 rounded-[40px] border-2 border-dashed border-gray-100">
            <h3 className="text-xl font-bold text-gray-900 mb-2">No hosted sessions yet</h3>
            <p className="text-gray-500 mb-8">Be the host of your own squad session.</p>
            <Link 
              to="/create-activity"
              className="inline-flex items-center gap-2 px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100"
            >
              Start Your First Session
            </Link>
          </div>
        )
      ) : (
        <div className="text-center py-20 bg-gray-50 rounded-[40px] border-2 border-dashed border-gray-100">
          <h3 className="text-xl font-bold text-gray-900 mb-2">Looking for a squad?</h3>
          <p className="text-gray-500 mb-8">Browse upcoming activities and join the fun.</p>
          <Link 
            to="/dashboard"
            className="inline-flex items-center gap-2 px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100"
          >
            Explore Activities
          </Link>
        </div>
      )}
    </div>
  );
}
