import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  doc, 
  onSnapshot, 
  collection, 
  query, 
  orderBy, 
  addDoc, 
  deleteDoc, 
  updateDoc, 
  setDoc,
  serverTimestamp,
  increment,
  getDocs,
  where
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { useAuth } from '../lib/AuthContext';
import { Activity, Registration, Message as MessageType } from '../types';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Users, 
  Share2, 
  MessageSquare, 
  Send, 
  CheckCircle2, 
  UserPlus, 
  UserMinus,
  ArrowLeft,
  MoreVertical,
  Trash2
} from 'lucide-react';
import { formatDate, formatTime, cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export default function ActivityPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, profile, signIn } = useAuth();
  
  const [activity, setActivity] = useState<Activity | null>(null);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [loading, setLoading] = useState(true);
  const [msgText, setMsgText] = useState('');
  const [showShareTooltip, setShowShareTooltip] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const userRegistration = registrations.find(r => r.userId === user?.uid);

  useEffect(() => {
    if (!id) return;

    const activityRef = doc(db, 'activities', id);
    
    // Listen to Activity Details
    const unsubActivity = onSnapshot(activityRef, (doc) => {
      if (doc.exists()) {
        setActivity({ id: doc.id, ...doc.data() } as Activity);
      } else {
        navigate('/dashboard');
      }
      setLoading(false);
    });

    // Listen to Registrations
    const regQuery = query(collection(db, 'activities', id, 'registrations'), orderBy('updatedAt', 'asc'));
    const unsubReg = onSnapshot(regQuery, (snapshot) => {
      setRegistrations(snapshot.docs.map(d => ({ id: d.id, ...d.data() })) as Registration[]);
    });

    // Listen to Messages
    const msgQuery = query(collection(db, 'activities', id, 'messages'), orderBy('createdAt', 'asc'));
    const unsubMsg = onSnapshot(msgQuery, (snapshot) => {
      setMessages(snapshot.docs.map(d => ({ id: d.id, ...d.data() })) as MessageType[]);
    });

    return () => {
      unsubActivity();
      unsubReg();
      unsubMsg();
    };
  }, [id, navigate]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleRSVP = async (status: 'going' | 'maybe' | 'not going') => {
    if (!user || !id || !activity) {
      if (!user) signIn();
      return;
    }

    try {
      const regRef = doc(db, 'activities', id, 'registrations', user.uid);
      const isAlreadyJoined = !!userRegistration;

      if (status === 'not going' && isAlreadyJoined) {
        await deleteDoc(regRef);
        await updateDoc(doc(db, 'activities', id), {
          currentParticipantCount: increment(-1)
        });
      } else {
        await setDoc(regRef, {
          activityId: id,
          userId: user.uid,
          userName: profile?.displayName || user.displayName || 'Anonymous',
          userPhoto: profile?.photoURL || user.photoURL || '',
          status,
          updatedAt: serverTimestamp()
        });

        if (!isAlreadyJoined) {
          await updateDoc(doc(db, 'activities', id), {
            currentParticipantCount: increment(1)
          });
        }
      }
    } catch (err) {
      console.error("RSVP Error:", err);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !id || !msgText.trim()) return;

    try {
      await addDoc(collection(db, 'activities', id, 'messages'), {
        activityId: id,
        userId: user.uid,
        userName: profile?.displayName || user.displayName || 'Anonymous',
        userPhoto: profile?.photoURL || user.photoURL || '',
        text: msgText.trim(),
        createdAt: serverTimestamp()
      });
      setMsgText('');
    } catch (err) {
      console.error("Message Error:", err);
    }
  };

  const shareLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setShowShareTooltip(true);
    setTimeout(() => setShowShareTooltip(false), 2000);
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
    </div>
  );

  if (!activity) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <button 
        onClick={() => navigate(-1)}
        className="mb-8 flex items-center gap-2 text-gray-500 hover:text-indigo-600 font-bold transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <div className="grid lg:grid-cols-3 gap-12">
        {/* Main Info Column */}
        <div className="lg:col-span-2 space-y-12">
          {/* Header Card */}
          <div className="bg-white rounded-3xl border border-gray-100 p-8 shadow-sm">
            <div className="flex flex-wrap items-center gap-3 mb-6">
              <span className="px-4 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-black uppercase tracking-wider">
                {activity.type}
              </span>
              <span className="px-4 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-bold uppercase tracking-wider">
                {activity.isPublic ? 'Public Session' : 'Private Session'}
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-black text-gray-900 mb-6 leading-tight">
              {activity.title}
            </h1>

            <div className="grid sm:grid-cols-2 gap-6 mb-8 py-8 border-y border-gray-50 text-gray-600">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Date</p>
                  <p className="font-bold text-gray-900">{formatDate(activity.date)}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Starts At</p>
                  <p className="font-bold text-gray-900">{formatTime(activity.startTime)}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Location</p>
                  <p className="font-bold text-gray-900">{activity.location}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Participants</p>
                  <p className="font-bold text-gray-900">{activity.currentParticipantCount} / {activity.maxParticipants} Joined</p>
                </div>
              </div>
            </div>

            <div className="prose prose-indigo max-w-none">
              <h3 className="text-lg font-bold text-gray-900 mb-3">About this session</h3>
              <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">
                {activity.description || "No description provided."}
              </p>
            </div>

            <div className="mt-12 flex flex-wrap items-center gap-4">
              <div className="relative">
                <button 
                  onClick={shareLink}
                  className="flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-2xl font-bold hover:bg-black transition-all shadow-xl shadow-gray-200"
                >
                  <Share2 className="w-4 h-4" />
                  Invite Friends
                </button>
                <AnimatePresence>
                  {showShareTooltip && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-lg shadow-lg"
                    >
                      Copied!
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              
              {activity.creatorId === user?.uid && (
                <button 
                  className="p-3 text-red-500 hover:bg-red-50 rounded-2xl transition-all"
                  onClick={async () => {
                    if (window.confirm("Delete this activity?")) {
                      await deleteDoc(doc(db, 'activities', activity.id));
                      navigate('/dashboard');
                    }
                  }}
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>

          {/* Chat Section */}
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden flex flex-col h-[600px]">
            <div className="p-6 border-b border-gray-50 flex items-center gap-3">
              <MessageSquare className="w-5 h-5 text-indigo-600" />
              <h2 className="text-xl font-bold">Discussion</h2>
              <span className="ml-auto text-xs font-bold text-gray-400">{messages.length} messages</span>
            </div>

            <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50/50">
              {messages.map((m) => (
                <div key={m.id} className={cn(
                  "flex gap-4 max-w-[85%]",
                  m.userId === user?.uid ? "ml-auto flex-row-reverse" : ""
                )}>
                  <div className="flex-shrink-0">
                    {m.userPhoto ? (
                      <img src={m.userPhoto} alt={m.userName} className="w-8 h-8 rounded-full border border-gray-200" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center font-bold text-indigo-600 text-xs">
                        {m.userName.charAt(0)}
                      </div>
                    )}
                  </div>
                  <div className={cn(
                    "p-4 rounded-2xl text-sm",
                    m.userId === user?.uid 
                      ? "bg-indigo-600 text-white rounded-tr-none" 
                      : "bg-white text-gray-900 border border-gray-100 rounded-tl-none shadow-sm"
                  )}>
                    <p className="font-black text-[10px] uppercase tracking-widest mb-1 opacity-70">
                      {m.userName}
                    </p>
                    <p className="font-medium leading-relaxed">{m.text}</p>
                  </div>
                </div>
              ))}
              {messages.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-gray-400 italic">
                  <p>No messages yet. Start the conversation!</p>
                </div>
              )}
            </div>

            <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-gray-50 flex gap-3">
              <input 
                type="text"
                placeholder={user ? "Type a message..." : "Sign in to chat"}
                disabled={!user}
                className="flex-1 px-5 py-3 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                value={msgText}
                onChange={(e) => setMsgText(e.target.value)}
              />
              <button 
                type="submit"
                disabled={!user || !msgText.trim()}
                className="p-3 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 disabled:opacity-50 transition-all shadow-lg shadow-indigo-100"
              >
                <Send className="w-5 h-5" />
              </button>
            </form>
          </div>
        </div>

        {/* Sidebar: RSVP & Participants */}
        <div className="space-y-12">
          {/* RSVP Card */}
          <div className="bg-white rounded-3xl border border-gray-100 p-8 shadow-xl shadow-gray-100 sticky top-24">
            <h3 className="text-xl font-bold mb-6">Are you going?</h3>
            <div className="space-y-3">
              <button 
                onClick={() => handleRSVP('going')}
                className={cn(
                  "w-full flex items-center justify-between p-4 rounded-2xl font-bold transition-all border",
                  userRegistration?.status === 'going'
                    ? "bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-100"
                    : "bg-white text-gray-600 border-gray-100 hover:border-indigo-200"
                )}
              >
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5" />
                  I'm going
                </div>
                {userRegistration?.status === 'going' && <CheckCircle2 className="w-5 h-5 fill-white text-indigo-600" />}
              </button>
              
              <button 
                onClick={() => handleRSVP('maybe')}
                className={cn(
                  "w-full flex items-center justify-between p-4 rounded-2xl font-bold transition-all border",
                  userRegistration?.status === 'maybe'
                    ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                    : "bg-white text-gray-600 border-gray-100 hover:border-indigo-200"
                )}
              >
                Maybe
              </button>

              <button 
                onClick={() => handleRSVP('not going')}
                className={cn(
                  "w-full flex items-center justify-between p-4 rounded-2xl font-bold transition-all border",
                  userRegistration?.status === 'not going' || (!userRegistration && user)
                    ? "bg-red-50 text-red-600 border-red-100"
                    : "bg-white text-gray-600 border-gray-100 hover:border-red-100"
                )}
              >
                Not going
              </button>
            </div>

            <div className="mt-8 pt-8 border-t border-gray-50">
              <h4 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-6">Squad Members</h4>
              <div className="space-y-4 max-h-[300px] overflow-y-auto no-scrollbar">
                {registrations.filter(r => r.status === 'going').map((r) => (
                  <div key={r.userId} className="flex items-center gap-3">
                    {r.userPhoto ? (
                      <img src={r.userPhoto} alt={r.userName} className="w-10 h-10 rounded-xl border border-gray-100" />
                    ) : (
                      <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center font-bold text-gray-400">
                        {r.userName.charAt(0)}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-gray-900 truncate">{r.userName}</p>
                      <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Going</p>
                    </div>
                  </div>
                ))}
                {registrations.filter(r => r.status === 'maybe').map((r) => (
                  <div key={r.userId} className="flex items-center gap-3 opacity-60">
                    <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center font-bold text-gray-400">
                      {r.userPhoto ? (
                         <img src={r.userPhoto} alt={r.userName} className="w-10 h-10 rounded-xl" />
                      ) : (
                        r.userName.charAt(0)
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 truncate">{r.userName}</p>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Maybe</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
