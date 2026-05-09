import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, doc, writeBatch, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../lib/AuthContext';
import { ActivityType } from '../types';
import { Calendar, Clock, MapPin, Users, Type, AlignLeft, Globe, Lock, Check } from 'lucide-react';
import { motion } from 'motion/react';
import { cn, handleFirestoreError, OperationType } from '../lib/utils';

export default function CreateActivityPage() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    startTime: '',
    location: '',
    type: 'football' as ActivityType,
    maxParticipants: 10,
    isPublic: true,
  });

  const activityTypes: ActivityType[] = [
    'football', 'basketball', 'running', 'gym', 'coffee', 'boardgames', 'hiking', 'tennis', 'gaming', 'other'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      const batch = writeBatch(db);
      
      // Create Activity Document
      const activityRef = doc(collection(db, 'activities'));
      const activityData = {
        ...formData,
        creatorId: user.uid,
        creatorName: profile?.displayName || user.displayName || 'Anonymous',
        currentParticipantCount: 1,
        createdAt: serverTimestamp(),
      };
      batch.set(activityRef, activityData);

      // Create Registration Document (using UID as ID for uniqueness)
      const regRef = doc(db, 'activities', activityRef.id, 'registrations', user.uid);
      const regData = {
        activityId: activityRef.id,
        userId: user.uid,
        userName: profile?.displayName || user.displayName || 'Anonymous',
        userPhoto: profile?.photoURL || user.photoURL || '',
        status: 'going',
        updatedAt: serverTimestamp(),
      };
      batch.set(regRef, regData);

      await batch.commit();
      navigate(`/activity/${activityRef.id}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'activities');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="mb-12">
        <h1 className="text-4xl font-black text-gray-900 mb-4">Host a Session</h1>
        <p className="text-gray-500 text-lg">Enter the details of your activity to invite your squad.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-10">
        {/* Basic Info Container */}
        <div className="bg-white rounded-3xl border border-gray-100 p-8 shadow-sm space-y-8">
          <div>
            <label className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-3 uppercase tracking-wider">
              <Type className="w-4 h-4 text-indigo-500" />
              Session Title
            </label>
            <input
              required
              type="text"
              placeholder="e.g. 5-a-side Football at West Park"
              className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-gray-900 font-medium"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-3 uppercase tracking-wider">
              <AlignLeft className="w-4 h-4 text-indigo-500" />
              Description
            </label>
            <textarea
              rows={4}
              placeholder="Tell people what to bring, where to meet, etc."
              className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-gray-900 font-medium resize-none"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>
        </div>

        {/* Categories */}
        <div className="space-y-4">
          <label className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-3 uppercase tracking-wider mx-4">
            Category
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {activityTypes.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setFormData({ ...formData, type })}
                className={cn(
                  "px-4 py-3 rounded-2xl text-xs font-bold capitalize transition-all border",
                  formData.type === type 
                    ? "bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-100" 
                    : "bg-white text-gray-500 border-gray-100 hover:bg-gray-50"
                )}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Logic Row */}
        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-white rounded-3xl border border-gray-100 p-8 shadow-sm space-y-8">
            <div>
              <label className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-3 uppercase tracking-wider">
                <Calendar className="w-4 h-4 text-indigo-500" />
                Date
              </label>
              <input
                required
                type="date"
                min={new Date().toISOString().split('T')[0]}
                className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-gray-900 font-medium"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-3 uppercase tracking-wider">
                <Clock className="w-4 h-4 text-indigo-500" />
                Start Time
              </label>
              <input
                required
                type="time"
                className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-gray-900 font-medium"
                value={formData.startTime}
                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
              />
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-gray-100 p-8 shadow-sm space-y-8">
            <div>
              <label className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-3 uppercase tracking-wider">
                <MapPin className="w-4 h-4 text-indigo-500" />
                Location
              </label>
              <input
                required
                type="text"
                placeholder="Where's the session?"
                className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-gray-900 font-medium"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-3 uppercase tracking-wider">
                <Users className="w-4 h-4 text-indigo-500" />
                Max Participants
              </label>
              <input
                required
                type="number"
                min="2"
                max="100"
                className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-gray-900 font-medium"
                value={formData.maxParticipants}
                onChange={(e) => setFormData({ ...formData, maxParticipants: parseInt(e.target.value) })}
              />
            </div>
          </div>
        </div>

        {/* Privacy */}
        <div className="flex items-center gap-6 px-4">
          <button
            type="button"
            onClick={() => setFormData({ ...formData, isPublic: true })}
            className={cn(
              "flex-1 flex items-center justify-center gap-3 p-5 rounded-3xl border transition-all",
              formData.isPublic 
                ? "bg-indigo-50 border-indigo-200 text-indigo-700" 
                : "bg-white border-gray-100 text-gray-500"
            )}
          >
            <Globe className="w-5 h-5" />
            <div className="text-left">
              <span className="block font-bold">Public</span>
              <span className="text-xs opacity-70 italic">Visible on dashboard</span>
            </div>
            {formData.isPublic && <Check className="w-5 h-5 ml-auto" />}
          </button>

          <button
            type="button"
            onClick={() => setFormData({ ...formData, isPublic: false })}
            className={cn(
              "flex-1 flex items-center justify-center gap-3 p-5 rounded-3xl border transition-all",
              !formData.isPublic 
                ? "bg-indigo-50 border-indigo-200 text-indigo-700" 
                : "bg-white border-gray-100 text-gray-500"
            )}
          >
            <Lock className="w-5 h-5" />
            <div className="text-left">
              <span className="block font-bold">Private</span>
              <span className="text-xs opacity-70 italic">Link only access</span>
            </div>
            {!formData.isPublic && <Check className="w-5 h-5 ml-auto" />}
          </button>
        </div>

        <div className="pt-6">
          <button
            disabled={loading}
            type="submit"
            className="w-full py-5 bg-indigo-600 text-white rounded-3xl text-xl font-bold hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed group"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                Creating Squad...
              </span>
            ) : (
              "Assemble the Squad"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
