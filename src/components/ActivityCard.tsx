import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, Clock, Users, ArrowRight } from 'lucide-react';
import { Activity } from '../types';
import { formatDate, formatTime, cn } from '../lib/utils';

interface ActivityCardProps {
  activity: Activity;
  className?: string;
}

export default function ActivityCard({ activity, className }: ActivityCardProps) {
  const typeEmojis: Record<string, string> = {
    football: '⚽',
    basketball: '🏀',
    running: '🏃',
    gym: '🏋️',
    coffee: '☕',
    boardgames: '🎲',
    hiking: '🌿',
    tennis: '🎾',
    gaming: '🎮',
    other: '✨',
  };

  const isFull = activity.currentParticipantCount >= activity.maxParticipants;

  return (
    <Link 
      to={`/activity/${activity.id}`}
      className={cn(
        "group flex gap-5 bg-white p-5 rounded-3xl border border-natural-border shadow-sm hover:shadow-md transition-all duration-300",
        className
      )}
    >
      <div className="w-24 h-24 bg-natural-bg rounded-2xl flex-shrink-0 flex items-center justify-center text-3xl group-hover:scale-105 transition-transform">
        {typeEmojis[activity.type] || typeEmojis.other}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-start mb-1 gap-2">
          <h3 className="font-semibold text-lg text-natural-heading truncate group-hover:text-olive transition-colors">
            {activity.title}
          </h3>
          <span className={cn(
            "text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md whitespace-nowrap",
            isFull ? "text-red-500 bg-red-50" : "text-sage bg-natural-bg"
          )}>
            {isFull ? 'FULL' : `${activity.currentParticipantCount}/${activity.maxParticipants} Joined`}
          </span>
        </div>
        
        <p className="text-sm text-natural-muted mb-3 flex items-center gap-1.5 truncate">
          <MapPin className="w-3.5 h-3.5" />
          {activity.location} • {formatDate(activity.date)}
        </p>

        <div className="flex items-center justify-between">
          <div className="flex -space-x-2">
            {[...Array(Math.min(3, activity.currentParticipantCount))].map((_, i) => (
              <div key={i} className="w-7 h-7 rounded-full border-2 border-white bg-natural-card"></div>
            ))}
            {activity.currentParticipantCount > 3 && (
              <div className="w-7 h-7 rounded-full border-2 border-white bg-sage flex items-center justify-center text-[10px] text-white font-bold">
                +{activity.currentParticipantCount - 3}
              </div>
            )}
          </div>
          <span className="text-sm font-semibold text-olive hover:underline flex items-center gap-1">
            View Details <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
          </span>
        </div>
      </div>
    </Link>
  );
}
