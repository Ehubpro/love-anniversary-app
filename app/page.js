"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import { Heart, Lock, Unlock, Calendar, Plus, Trash2, LogOut, Key, Clock, MessageCircleHeart, Loader2, Music, Play, Pause, Sparkles, Infinity as InfinityIcon, Stars, Moon, BookHeart, PenLine, Smile, Frown, Meh, ChevronLeft, ChevronRight, Hourglass, Image as ImageIcon, MapPin, Ticket, Home, Volume2, VolumeX, X, ZoomIn, AlertCircle, Upload, Palette, Snowflake, Ghost, Zap, StickyNote, BarChart2, SkipForward, SkipBack, Gamepad2, HelpCircle, RefreshCw, CheckCircle, XCircle, CheckSquare, Sparkle, Settings, Save, Edit, Edit2, Pen, FolderHeart, FolderPlus, Layers, Gift, Dna, BrainCircuit, Lightbulb, Star as StarIcon, Info } from 'lucide-react';
import { signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { collection, addDoc, deleteDoc, doc, onSnapshot, query, serverTimestamp, updateDoc, setDoc, getDoc } from 'firebase/firestore';
import { db, auth } from '@/lib/firebase'; 
import Image from 'next/image';

// --- GLOBAL CONFIG & THEME SETUP ---
const THEMES = {
  default: {
    id: 'default', name: 'Tình Yêu (Dịu)', bgGradient: 'from-rose-100 via-pink-100 to-rose-200', btnGradient: 'from-rose-500 to-pink-600', accentText: 'text-rose-600', softBg: 'bg-white/60', borderColor: 'border-rose-200', shadowColor: 'shadow-rose-300/50', textColor: 'text-gray-800', particles: ['❤️', '✨', '🌹', '🥰'],
    wheelColors: ['#FF9A9E', '#FECFEF', '#FFB3C1', '#FFD1FF', '#FBC2EB', '#A18CD1', '#F6D365', '#FDA085']
  },
  night: {
    id: 'night', name: 'Màn Đêm', bgGradient: 'from-slate-900 via-purple-900 to-slate-900', btnGradient: 'from-purple-500 to-indigo-500', accentText: 'text-purple-300', softBg: 'bg-slate-800/60', borderColor: 'border-slate-700', shadowColor: 'shadow-purple-900/50', textColor: 'text-slate-100', particles: ['✨', '🌙', '⭐', '🌌'],
    wheelColors: ['#4B0082', '#8A2BE2', '#483D8B', '#7B68EE', '#9400D3', '#9932CC', '#BA55D3', '#800080']
  },
  christmas: {
    id: 'christmas', name: 'Giáng Sinh', bgGradient: 'from-red-100 via-green-50 to-red-100', btnGradient: 'from-red-700 to-green-800', accentText: 'text-red-700', softBg: 'bg-white/70', borderColor: 'border-red-300', shadowColor: 'shadow-red-200', textColor: 'text-gray-800', particles: ['❄️', '🎄', '🎅', '🎁'],
    wheelColors: ['#D42426', '#2F5233', '#F1D592', '#AEBB9F', '#B01B2E', '#165B33', '#F8B229', '#E63946']
  },
  halloween: {
    id: 'halloween', name: 'Halloween', bgGradient: 'from-orange-100 via-purple-100 to-gray-200', btnGradient: 'from-orange-600 to-purple-800', accentText: 'text-orange-700', softBg: 'bg-white/70', borderColor: 'border-orange-300', shadowColor: 'shadow-orange-200', textColor: 'text-gray-900', particles: ['🎃', '👻', '🦇', '💀'],
    wheelColors: ['#FF7518', '#800080', '#2C2C2C', '#663399', '#FF4500', '#4B0082', '#3E3E3E', '#A9A9A9']
  },
  tet: {
    id: 'tet', name: 'Tết Nguyên Đán', bgGradient: 'from-red-50 via-yellow-100 to-red-100', btnGradient: 'from-red-600 to-yellow-600', accentText: 'text-red-700', softBg: 'bg-white/70', borderColor: 'border-yellow-300', shadowColor: 'shadow-red-200', textColor: 'text-red-900', particles: ['🧧', '🌸', '💰', '🎆'],
    wheelColors: ['#FF0000', '#FFFF00', '#FFD700', '#DC143C', '#FFA500', '#B22222', '#F0E68C', '#FF4500']
  }
};

const getSeasonalThemeId = () => {
  const month = new Date().getMonth() + 1;
  if (month === 12) return 'christmas';
  if (month === 10) return 'halloween';
  if (month === 1 || month === 2) return 'tet';
  return 'default';
};

// --- UTILS & COMPONENTS ---
const compressImage = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 800; const MAX_HEIGHT = 800;
        let width = img.width; let height = img.height;
        if (width > height) { if (width > MAX_WIDTH) { height *= MAX_WIDTH / width; width = MAX_WIDTH; } } 
        else { if (height > MAX_HEIGHT) { width *= MAX_HEIGHT / height; height = MAX_HEIGHT; } }
        canvas.width = width; canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.7));
      };
    };
    reader.onerror = (error) => reject(error);
  });
};

const getGreeting = () => {
    const hour = new Date().getHours();
    if(hour < 12) return "Chào buổi sáng";
    if(hour < 18) return "Chào buổi chiều";
    return "Chào buổi tối";
}

// --- NEW UX COMPONENTS ---

// 1. Toast Notification Component
const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.3 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.5, y: 20 }}
      className={`fixed bottom-24 left-1/2 -translate-x-1/2 md:bottom-10 md:left-auto md:translate-x-0 md:right-10 z-[9999] px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 backdrop-blur-md border ${
        type === 'error' ? 'bg-red-500/90 text-white border-red-400' : 'bg-white/90 text-gray-800 border-gray-200'
      }`}
    >
      {type === 'error' ? <AlertCircle size={20} /> : <CheckCircle size={20} className="text-green-500" />}
      <span className="font-bold text-sm">{message}</span>
    </motion.div>
  );
};

// 2. Custom Confirm Modal
const ConfirmModal = ({ isOpen, onClose, onConfirm, title, message, theme }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <motion.div initial={{scale:0.9, opacity:0}} animate={{scale:1, opacity:1}} className="bg-white rounded-[2rem] p-6 max-w-sm w-full shadow-2xl border border-gray-100">
        <div className="flex justify-center mb-4 text-rose-500">
            <AlertCircle size={48} className="stroke-1"/>
        </div>
        <h3 className="text-xl font-bold text-gray-800 mb-2 text-center">{title}</h3>
        <p className="text-gray-500 mb-6 text-sm text-center">{message}</p>
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-3 bg-gray-100 rounded-xl font-bold text-gray-600 hover:bg-gray-200 transition-colors">Hủy</button>
          <button onClick={() => { onConfirm(); onClose(); }} className={`flex-1 py-3 rounded-xl font-bold text-white bg-gradient-to-r ${theme.btnGradient} shadow-lg hover:shadow-xl transition-all`}>Đồng ý</button>
        </div>
      </motion.div>
    </div>
  )
}

// 3. Lightbox / Image Carousel
const Lightbox = ({ images, initialIndex, onClose }) => {
    const [index, setIndex] = useState(initialIndex);
    
    // Handle arrow keys
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'ArrowRight') nextImage();
            if (e.key === 'ArrowLeft') prevImage();
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [index]);

    const nextImage = (e) => {
        e?.stopPropagation();
        setIndex((prev) => (prev + 1) % images.length);
    };

    const prevImage = (e) => {
        e?.stopPropagation();
        setIndex((prev) => (prev - 1 + images.length) % images.length);
    };

    return (
        <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            className="fixed inset-0 z-[250] bg-black/95 flex items-center justify-center"
            onClick={onClose}
        >
            <button onClick={onClose} className="absolute top-4 right-4 text-white/70 hover:text-white p-2 z-50">
                <X size={32} />
            </button>

            {images.length > 1 && (
                <>
                    <button onClick={prevImage} className="absolute left-4 p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors z-50">
                        <ChevronLeft size={32} />
                    </button>
                    <button onClick={nextImage} className="absolute right-4 p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors z-50">
                        <ChevronRight size={32} />
                    </button>
                </>
            )}

            <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="relative max-w-full max-h-full p-4 flex items-center justify-center w-full h-full"
            >
                <img 
                    src={images[index]} 
                    className="max-w-full max-h-[90vh] object-contain rounded-md shadow-2xl" 
                    onClick={(e) => e.stopPropagation()}
                />
            </motion.div>
            
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-black/50 px-4 py-1 rounded-full text-white text-xs font-bold backdrop-blur-sm">
                {index + 1} / {images.length}
            </div>
        </motion.div>
    );
};

// --- EXISTING COMPONENTS (Unchanged or Slightly Modified) ---

const GlobalStyles = () => (
  <style jsx global>{`
    @import url('https://fonts.googleapis.com/css2?family=Dancing+Script:wght@400;700&family=Outfit:wght@300;400;500;700&family=Playfair+Display:ital,wght@0,400;0,600;0,800;1,400&family=Share+Tech+Mono&display=swap');
    
    .font-script { font-family: 'Dancing Script', cursive; }
    .font-serif-display { font-family: 'Playfair Display', serif; }
    .font-body { font-family: 'Outfit', sans-serif; }
    
    .glass-panel {
      background: rgba(255, 255, 255, 0.4); 
      backdrop-filter: blur(20px);
      border: 1px solid rgba(255, 255, 255, 0.4);
    }
    .dark-glass {
      background: rgba(15, 23, 42, 0.6);
      border: 1px solid rgba(255, 255, 255, 0.1);
    }
    .masonry-grid { column-count: 2; column-gap: 0.5rem; }
    @media (min-width: 768px) { .masonry-grid { column-count: 3; column-gap: 1rem; } }
    .masonry-item { break-inside: avoid; margin-bottom: 1rem; }
    .note-shadow { box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.05); }
    .animate-spin-fast { animation: spin 0.5s linear infinite; }
    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    .will-change-transform { will-change: transform; }
  `}</style>
);

const FloatingParticles = React.memo(({ theme }) => {
  const particles = Array.from({ length: 15 });
  const particleSymbols = THEMES[theme]?.particles || THEMES.default.particles;
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  if (!mounted) return <div className="fixed inset-0 pointer-events-none overflow-hidden z-0"></div>;
  
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {particles.map((_, i) => (
        <motion.div
          key={i}
          initial={{ y: "110vh", x: Math.random() * 100 + "vw", opacity: 0 }}
          animate={{ y: "-10vh", opacity: [0, 0.8, 0], scale: [0, Math.random() * 1 + 0.5, 0], rotate: [0, 360] }}
          transition={{ duration: Math.random() * 15 + 10, repeat: Infinity, delay: Math.random() * 5, ease: "easeInOut" }}
          className="absolute text-2xl will-change-transform"
        >
          {particleSymbols[i % particleSymbols.length]}
        </motion.div>
      ))}
    </div>
  );
});

const TypewriterText = React.memo(({ text, className }) => {
    const [displayText, setDisplayText] = useState('');
    const [index, setIndex] = useState(0);
    const [mounted, setMounted] = useState(false);
    useEffect(() => { setMounted(true); }, []);
    useEffect(() => {
        if (!mounted) return;
        if (index < text.length) {
            const timeout = setTimeout(() => {
                setDisplayText(prev => prev + text[index]);
                setIndex(prev => prev + 1);
            }, 100);
            return () => clearTimeout(timeout);
        }
    }, [index, text, mounted]);
    return <span className={className}>{mounted ? displayText : text}<span>|</span></span>;
});

const RealMusicPlayer = React.memo(({ themeId, customMusicUrl }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef(null);
  
  const PLAYLIST = [
      { title: 'Romantic Piano', url: 'https://cdn.pixabay.com/download/audio/2022/10/18/audio_31c2730e64.mp3' },
      { title: 'Chill Lo-Fi', url: 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3' },
      { title: 'Acoustic Love', url: 'https://cdn.pixabay.com/download/audio/2022/03/10/audio_5b383124b8.mp3' }
  ];
  const tracks = customMusicUrl ? [{title: 'Nhạc Của Bạn', url: customMusicUrl}, ...PLAYLIST] : PLAYLIST;
  const [currentTrack, setCurrentTrack] = useState(0);
  const currentTheme = THEMES[themeId];

  useEffect(() => {
      if (isPlaying && audioRef.current) audioRef.current.play().catch(e => console.log("Play interrupted"));
  }, [currentTrack, isPlaying]);

  const togglePlay = () => { if (audioRef.current) { if (isPlaying) audioRef.current.pause(); else audioRef.current.play(); setIsPlaying(!isPlaying); } };
  const toggleMute = () => { if(audioRef.current) { audioRef.current.muted = !isMuted; setIsMuted(!isMuted); } };
  const nextTrack = () => setCurrentTrack((prev) => (prev + 1) % tracks.length);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2">
      <audio ref={audioRef} src={tracks[currentTrack].url} loop onEnded={nextTrack} />
      <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={toggleMute} className={`p-2 md:p-3 rounded-full backdrop-blur-md border border-white/30 ${currentTheme.id === 'night' ? 'bg-slate-800/50 text-white' : 'bg-white/40 text-gray-700'} shadow-sm transition-colors`}>
          {isMuted ? <VolumeX size={16}/> : <Volume2 size={16}/>}
      </motion.button>
      <div className={`flex items-center gap-2 pl-3 pr-2 py-1.5 md:py-2 rounded-full shadow-2xl backdrop-blur-xl border transition-all duration-500 bg-gradient-to-r ${currentTheme.btnGradient} text-white border-white/40`}>
        <div className="hidden md:flex flex-col items-start min-w-[80px]">
            <span className="text-[9px] uppercase tracking-wider opacity-80 font-body">Now Playing</span>
            <span className="text-xs font-bold font-body truncate w-20">{tracks[currentTrack].title}</span>
        </div>
        <button onClick={togglePlay} className="p-1.5 md:p-2 hover:bg-white/20 rounded-full">{isPlaying ? <Pause size={16} fill="currentColor"/> : <Play size={16} fill="currentColor"/>}</button>
        <button onClick={nextTrack} className="p-1.5 md:p-2 hover:bg-white/20 rounded-full"><SkipForward size={16} fill="currentColor"/></button>
      </div>
    </div>
  );
});

const DayCounter = React.memo(({ themeId, startDateStr }) => {
  const [time, setTime] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const theme = THEMES[themeId];

  useEffect(() => {
    const startDate = startDateStr ? new Date(startDateStr) : new Date(2024, 1, 14); 
    const timer = setInterval(() => {
      const now = new Date();
      const diff = now - startDate;
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / 1000 / 60) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      setTime({ days, hours, minutes, seconds });
    }, 1000);
    return () => clearInterval(timer);
  }, [startDateStr]);

  return (
    <div className="flex flex-col items-center relative py-6 md:py-10">
      <div className={`absolute -inset-10 bg-gradient-to-r ${theme.bgGradient} blur-3xl rounded-full opacity-30`}></div>
      <div className={`relative text-6xl md:text-9xl font-bold text-transparent bg-clip-text bg-gradient-to-b ${theme.id === 'night' ? 'from-purple-200 to-slate-400' : 'from-gray-800 to-gray-400'} drop-shadow-sm font-serif-display leading-none`}>{time.days}</div>
      <div className={`relative -mt-2 ${theme.softBg} backdrop-blur px-4 md:px-6 py-1 md:py-2 rounded-full border ${theme.borderColor} shadow-sm ${theme.textColor} font-medium tracking-[0.3em] uppercase text-[10px] md:text-sm flex items-center gap-3 font-body`}>
        <Heart size={12} className={`${theme.accentText} fill-current animate-pulse`}/> Days of Love <Heart size={12} className={`${theme.accentText} fill-current animate-pulse`}/>
      </div>
      <div className={`mt-4 flex gap-3 md:gap-4 ${theme.id === 'night' ? 'text-slate-400' : 'text-gray-400'} font-body text-xs md:text-sm font-light tracking-wider`}>
         <div className="flex flex-col items-center"><span className={`text-lg md:text-xl font-bold ${theme.textColor}`}>{String(time.hours).padStart(2, '0')}</span><span className="text-[8px] md:text-[10px] uppercase">Giờ</span></div>
         <span className="text-xl">:</span>
         <div className="flex flex-col items-center"><span className={`text-lg md:text-xl font-bold ${theme.textColor}`}>{String(time.minutes).padStart(2, '0')}</span><span className="text-[8px] md:text-[10px] uppercase">Phút</span></div>
         <span className="text-xl">:</span>
         <div className="flex flex-col items-center"><span className={`text-lg md:text-xl font-bold ${theme.textColor}`}>{String(time.seconds).padStart(2, '0')}</span><span className="text-[8px] md:text-[10px] uppercase">Giây</span></div>
      </div>
    </div>
  );
});

const LoginScreen = ({ onLogin, themeId, coupleName }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const theme = THEMES[themeId];

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      if (password === 'iloveyou') onLogin();
      else { setError('Mật khẩu chưa đúng. Gợi ý: iloveyou'); setIsLoading(false); }
    }, 1000);
  };

  return (
    <div className={`min-h-screen w-full flex items-center justify-center relative overflow-hidden bg-gradient-to-br ${theme.bgGradient} px-4`}>
      <motion.div initial={{ scale: 0.95, opacity: 0, y: 30 }} animate={{ scale: 1, opacity: 1, y: 0 }} className={`glass-panel ${theme.id === 'night' ? 'dark-glass' : ''} p-8 md:p-14 rounded-[2rem] md:rounded-[3rem] shadow-2xl max-w-lg w-full text-center relative z-10 border border-white/20`}>
        <div className="mb-6 md:mb-8 relative">
            <Heart className={`w-12 h-12 md:w-16 md:h-16 ${theme.accentText} fill-current mx-auto relative z-10 animate-pulse`} />
        </div>
        <h1 className={`text-4xl md:text-6xl font-script ${theme.textColor} mb-3`}>{coupleName || "Our Love Story"}</h1>
        <p className={`font-body ${theme.id === 'night' ? 'text-slate-300' : 'text-gray-500'} mb-8 md:mb-10 text-xs md:text-sm tracking-wide`}>Nhập mật khẩu để mở khóa hành trình</p>
        <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6">
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={`w-full px-6 py-3 md:py-4 bg-white/20 border-2 border-white/30 rounded-2xl focus:${theme.borderColor} outline-none text-center text-base md:text-lg tracking-[0.5em] font-body ${theme.textColor}`} placeholder="••••••" />
          {error && <p className={`${theme.accentText} text-xs md:text-sm font-medium`}>{error}</p>}
          <button type="submit" disabled={isLoading} className={`w-full bg-gradient-to-r ${theme.btnGradient} text-white font-bold py-3 md:py-4 rounded-2xl ${theme.shadowColor} shadow-xl flex items-center justify-center gap-3 font-body tracking-wider uppercase text-xs md:text-sm`}>
            {isLoading ? <Loader2 className="animate-spin" /> : <Unlock size={18} />} Mở Cánh Cửa
          </button>
        </form>
      </motion.div>
    </div>
  );
};

// --- MODALS ---
const DiaryModal = ({ isOpen, onClose, initialData, onSubmit, themeId }) => {
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [mood, setMood] = useState('happy');
    const [content, setContent] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const theme = THEMES[themeId || 'default'];

    useEffect(() => {
        if (isOpen && initialData) {
            setDate(initialData.date); setMood(initialData.mood); setContent(initialData.content);
        } else if (isOpen) {
            setDate(new Date().toISOString().split('T')[0]); setMood('happy'); setContent('');
        }
    }, [isOpen, initialData]);

    if (!isOpen) return null;

    const handleSubmit = async () => {
        setIsProcessing(true);
        await onSubmit({ date, mood, content });
        setIsProcessing(false);
    };

    const moods = [
        { id: 'happy', icon: '😄', label: 'Vui vẻ', color: 'bg-green-100 text-green-600 border-green-200' },
        { id: 'love', icon: '🥰', label: 'Hạnh phúc', color: 'bg-pink-100 text-pink-600 border-pink-200' },
        { id: 'neutral', icon: '😐', label: 'Bình thường', color: 'bg-gray-100 text-gray-600 border-gray-200' },
        { id: 'sad', icon: '😢', label: 'Buồn', color: 'bg-blue-100 text-blue-600 border-blue-200' },
    ];

    return (
        <div className="fixed inset-0 bg-black/60 z-[200] flex items-center justify-center p-4 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-[2rem] w-full max-w-2xl shadow-2xl relative overflow-hidden flex flex-col md:flex-row max-h-[90vh]">
                <div className={`w-full md:w-1/3 bg-gradient-to-br ${theme.bgGradient} p-6 flex flex-col justify-center items-center text-center`}>
                    <BookHeart size={64} className={`${theme.accentText} mb-4`} />
                    <h3 className={`text-2xl font-bold font-serif-display ${theme.textColor}`}>Nhật Ký</h3>
                    <div className="mt-8 w-full"><input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="bg-white/50 backdrop-blur border border-white/40 rounded-xl px-4 py-2 w-full text-center font-bold outline-none text-gray-800"/></div>
                </div>
                <div className="flex-1 p-6 md:p-8 bg-[#fffbf0] flex flex-col overflow-y-auto">
                    <div className="mb-6"><div className="flex justify-between gap-2">{moods.map((m) => (<button key={m.id} onClick={() => setMood(m.id)} className={`flex-1 py-3 rounded-2xl border-2 flex flex-col items-center gap-1 ${mood === m.id ? `${m.color} scale-105 shadow-md` : 'bg-white border-transparent text-gray-400 grayscale hover:grayscale-0'}`}><span className="text-2xl">{m.icon}</span><span className="text-[10px] font-bold uppercase">{m.label}</span></button>))}</div></div>
                    <div className="flex-1 flex flex-col min-h-[200px]"><textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="Hãy kể về ngày hôm nay của bạn..." className="flex-1 w-full bg-transparent resize-none outline-none text-gray-700 text-lg leading-loose font-script p-0 border-none" style={{ backgroundImage: 'linear-gradient(transparent, transparent 31px, #e5e7eb 31px)', backgroundSize: '100% 32px', lineHeight: '32px' }}/></div>
                    <div className="flex gap-3 mt-6 pt-4 border-t border-gray-100"><button onClick={onClose} className="px-6 py-3 rounded-xl font-bold text-gray-500 hover:bg-gray-100">Đóng</button><button onClick={handleSubmit} disabled={isProcessing || !content.trim()} className={`flex-1 bg-gradient-to-r ${theme.btnGradient} text-white rounded-xl font-bold shadow-lg flex items-center justify-center gap-2`}>{isProcessing ? <Loader2 className="animate-spin"/> : <Save size={18} />} Lưu Nhật Ký</button></div>
                </div>
            </motion.div>
        </div>
    );
};

const SimpleInputModal = ({ isOpen, onClose, title, fields, onSubmit, themeId, initialData }) => {
    const [data, setData] = useState({});
    const [isProcessing, setIsProcessing] = useState(false);
    const theme = THEMES[themeId || 'default'];

    useEffect(() => {
        if (isOpen) {
            if (initialData) {
                const formattedData = { ...initialData };
                if (formattedData.date && !formattedData.startDate) formattedData.startDate = formattedData.date;
                if (formattedData.image && !formattedData.images) formattedData.images = [formattedData.image];
                setData(formattedData);
            } else setData({});
        }
    }, [isOpen, initialData]);

    const handleChange = (name, value) => setData(prev => ({...prev, [name]: value}));
    const handleFileSelect = async (e, fieldName, isMultiple) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;
        setIsProcessing(true);
        try {
            const compressedPromises = files.map(file => compressImage(file));
            const compressedBase64s = await Promise.all(compressedPromises);
            if (isMultiple) setData(prev => ({...prev, [fieldName]: [...(prev[fieldName] || []), ...compressedBase64s]}));
            else setData(prev => ({...prev, [fieldName]: compressedBase64s[0]}));
        } catch (err) { alert("Lỗi khi xử lý ảnh: " + err.message); } finally { setIsProcessing(false); }
    };
    const removeImage = (fieldName, index) => setData(prev => { const newImages = [...(prev[fieldName] || [])]; newImages.splice(index, 1); return { ...prev, [fieldName]: newImages }; });

    if(!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black/60 z-[200] flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-white p-6 rounded-3xl w-full max-w-md shadow-2xl relative max-h-[90vh] overflow-y-auto">
                <h3 className="text-xl font-bold mb-4 font-serif-display text-gray-800">{title}</h3>
                <div className="space-y-4">
                    {fields.map(f => (
                        <div key={f.name}>
                            <label className="text-xs font-bold text-gray-400 uppercase block mb-1">{f.label}</label>
                            {f.type === 'textarea' ? <textarea className={`w-full bg-gray-50 p-3 rounded-xl outline-none border focus:${theme.borderColor} text-gray-800`} rows={3} placeholder={f.placeholder} value={data[f.name] || ''} onChange={e=>handleChange(f.name, e.target.value)} />
                            : f.type === 'select' ? <div className="flex gap-2">{f.options.map(opt => (<button key={opt.value} onClick={()=>handleChange(f.name, opt.value)} className={`flex-1 py-2 rounded-xl text-xs font-bold border ${data[f.name]===opt.value ? `bg-gray-800 text-white` : `bg-gray-50 text-gray-500`}`}>{opt.label}</button>))}</div>
                            : f.type === 'image' || f.type === 'images' ? <div className="space-y-2">{(f.type === 'images' ? data[f.name] : (data[f.name] ? [data[f.name]] : []))?.length > 0 && <div className="grid grid-cols-3 gap-2 mb-2">{(f.type==='images' ? data[f.name] : [data[f.name]]).map((img, idx) => (<div key={idx} className="relative aspect-square rounded-lg overflow-hidden border border-gray-200"><img src={img} className="w-full h-full object-cover" /><button onClick={() => f.type==='images' ? removeImage(f.name, idx) : handleChange(f.name, '')} className="absolute top-1 right-1 bg-black/50 text-white p-1 rounded-full"><X size={10} /></button></div>))}</div>}<div className="flex gap-2"><label className={`flex-1 ${theme.softBg} hover:bg-opacity-80 ${theme.accentText} cursor-pointer py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 border ${theme.borderColor}`}>{isProcessing ? <Loader2 size={16} className="animate-spin"/> : <Upload size={16}/>} Thêm Ảnh<input type="file" className="hidden" accept="image/*" multiple={f.type==='images'} onChange={(e)=>handleFileSelect(e, f.name, f.type==='images')} disabled={isProcessing} /></label></div></div>
                            : f.type === 'quiz_options' ? <div className="space-y-2">{['A', 'B', 'C', 'D'].map((opt, i) => (<div key={i} className="flex gap-2 items-center"><span className="font-bold text-gray-400 w-4">{opt}</span><input className={`flex-1 bg-gray-50 p-2 rounded-lg text-sm border focus:${theme.borderColor} outline-none text-gray-800`} placeholder={`Đáp án ${opt}`} value={(data[f.name] && data[f.name][i]) || ''} onChange={e => { const currentOpts = [...(data[f.name] || [])]; currentOpts[i] = e.target.value; handleChange(f.name, currentOpts); }} /><button onClick={() => handleChange('correctAnswer', i)} className={`p-2 rounded-full ${data['correctAnswer'] === i ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-400'}`}><CheckCircle size={16} /></button></div>))}</div>
                            : <input type={f.type || 'text'} className={`w-full bg-gray-50 p-3 rounded-xl outline-none border focus:${theme.borderColor} text-gray-800`} placeholder={f.placeholder} value={data[f.name] || ''} onChange={e=>handleChange(f.name, e.target.value)} />}
                        </div>
                    ))}
                </div>
                <div className="flex gap-2 mt-6"><button onClick={onClose} className="flex-1 py-2 text-gray-500 hover:bg-gray-100 rounded-xl font-medium">Hủy</button><button onClick={() => onSubmit(data)} disabled={isProcessing} className={`flex-1 bg-gradient-to-r ${theme.btnGradient} text-white py-2 rounded-xl font-bold shadow-lg`}>{isProcessing ? 'Đang xử lý...' : 'Lưu'}</button></div>
            </div>
        </div>
    )
}

const SettingsModal = ({ isOpen, onClose, config, onSave, themeId }) => {
    const [formData, setFormData] = useState(config);
    const theme = THEMES[themeId || 'default'];
    useEffect(() => { if(config) setFormData(config); }, [config]);
    if(!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black/60 z-[200] flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-white p-6 rounded-3xl w-full max-w-md shadow-2xl relative">
                <h3 className="text-xl font-bold mb-6 font-serif-display text-gray-800 flex items-center gap-2"><Settings className="text-gray-500"/> Cài Đặt Hệ Thống</h3>
                <div className="space-y-4">
                    <div><label className="text-xs font-bold text-gray-400 uppercase block mb-1">Tên Ứng Dụng / Cặp Đôi</label><input className={`w-full bg-gray-50 p-3 rounded-xl outline-none border focus:${theme.borderColor} text-gray-800`} value={formData.coupleName} onChange={(e) => setFormData({...formData, coupleName: e.target.value})} /></div>
                    <div><label className="text-xs font-bold text-gray-400 uppercase block mb-1">Ngày Bắt Đầu Yêu</label><input type="date" className={`w-full bg-gray-50 p-3 rounded-xl outline-none border focus:${theme.borderColor} text-gray-800`} value={formData.startDate} onChange={(e) => setFormData({...formData, startDate: e.target.value})} /></div>
                    <div><label className="text-xs font-bold text-gray-400 uppercase block mb-1">Link Nhạc Nền (MP3 URL)</label><input className={`w-full bg-gray-50 p-3 rounded-xl outline-none border focus:${theme.borderColor} text-gray-800 text-sm`} value={formData.musicUrl} onChange={(e) => setFormData({...formData, musicUrl: e.target.value})} /></div>
                </div>
                <div className="flex gap-2 mt-8"><button onClick={onClose} className="flex-1 py-3 text-gray-500 hover:bg-gray-100 rounded-xl font-medium">Hủy</button><button onClick={() => onSave(formData)} className={`flex-1 bg-gradient-to-r ${theme.btnGradient} text-white py-3 rounded-xl font-bold shadow-lg flex items-center justify-center gap-2`}><Save size={18} /> Lưu Thay Đổi</button></div>
            </div>
        </div>
    )
}

// --- FEATURE COMPONENTS ---

const OnThisDayWidget = React.memo(({ memories, diaries, theme }) => {
    const today = new Date();
    const matches = [...memories, ...diaries].filter(item => {
        const dateStr = item.startDate || item.date;
        if (!dateStr) return false;
        const d = new Date(dateStr);
        return d.getDate() === today.getDate() && d.getMonth() === today.getMonth() && d.getFullYear() !== today.getFullYear();
    });
    if (matches.length === 0) return null;
    const randomMatch = matches[Math.floor(Math.random() * matches.length)];
    const isMemory = randomMatch.title !== undefined; 
    return (
        <motion.div initial={{y: -20, opacity: 0}} animate={{y: 0, opacity: 1}} className={`mb-10 p-5 md:p-6 rounded-2xl bg-gradient-to-r ${theme.btnGradient} text-white shadow-xl relative overflow-hidden`}>
            <div className="absolute top-0 right-0 p-4 opacity-20"><Sparkles size={64}/></div>
            <div className="relative z-10">
                <div className="flex items-center gap-2 mb-2 text-white/80 text-xs font-bold uppercase tracking-wider"><Calendar size={14}/> Ngày Này Năm Xưa</div>
                <h3 className="text-xl md:text-2xl font-serif-display font-bold mb-1">{isMemory ? randomMatch.title : 'Nhật Ký Cũ'}</h3>
                <p className="text-white/90 font-light text-sm line-clamp-2 italic">"{isMemory ? randomMatch.description : randomMatch.content}"</p>
            </div>
        </motion.div>
    );
});

const BucketListSection = React.memo(({ items, isAdmin, onAdd, onDelete, onToggle, theme }) => {
    const [newItem, setNewItem] = useState("");
    const handleAdd = () => { if(newItem.trim()) { onAdd({ content: newItem, isDone: false }); setNewItem(""); } };
    return (
        <div className={`mb-12 p-5 md:p-6 rounded-3xl ${theme.id==='night' ? 'bg-slate-800/50 border-slate-700' : 'bg-white/50 border-white'} border backdrop-blur-sm`}>
            <div className="flex items-center gap-3 mb-4"><CheckSquare className={theme.accentText} size={24}/><h2 className={`text-xl md:text-2xl font-serif-display font-bold ${theme.textColor}`}>Cùng Nhau Thực Hiện</h2></div>
            <div className="space-y-3 mb-4">
                {items.map(item => (
                    <div key={item.id} className="flex items-center gap-3 group">
                        <button onClick={() => onToggle(item.id, !item.isDone)} className={`p-1 rounded transition-colors ${item.isDone ? 'text-green-500' : 'text-gray-300 hover:text-green-400'}`}>{item.isDone ? <CheckCircle size={20}/> : <div className="w-5 h-5 rounded-full border-2 border-current"/>}</button>
                        <span className={`flex-1 font-body text-sm md:text-base ${item.isDone ? 'line-through opacity-50' : ''} ${theme.textColor}`}>{item.content}</span>
                        {isAdmin && <button onClick={() => onDelete(item.id)} className="md:opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-opacity"><X size={16}/></button>}
                    </div>
                ))}
            </div>
            {isAdmin && <div className="flex gap-2"><input value={newItem} onChange={(e) => setNewItem(e.target.value)} placeholder="Thêm điều muốn làm..." className={`flex-1 bg-transparent border-b ${theme.borderColor} py-2 outline-none text-sm ${theme.textColor}`} onKeyDown={(e) => e.key === 'Enter' && handleAdd()} /><button onClick={handleAdd} className={`text-xs font-bold uppercase ${theme.accentText}`}>Thêm</button></div>}
        </div>
    )
});

const StickyNotesSection = React.memo(({ notes, isAdmin, onDelete, onAdd, themeId, coupleName }) => {
    const theme = THEMES[themeId];
    return (
        <div className="mb-20">
            <div className="flex justify-between items-end mb-6">
                <div><div className={`text-lg md:text-xl font-bold font-body opacity-80 ${theme.textColor} mb-1 flex items-center gap-2`}><TypewriterText text={`${getGreeting()}, ${coupleName?.split('&')[0] || "Tình yêu"} ❤️`} className="" /></div><h2 className={`text-2xl md:text-3xl font-serif-display font-bold ${theme.textColor}`}>Lời Nhắn Nhỏ</h2></div>
                {isAdmin && <button onClick={onAdd} className={`bg-gradient-to-r ${theme.btnGradient} text-white p-2 rounded-full shadow-lg`}><Plus size={16}/></button>}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {notes.map((note) => (
                    <motion.div key={note.id} whileHover={{ scale: 1.05, rotate: 2 }} className={`p-4 rounded-xl note-shadow relative min-h-[140px] flex flex-col justify-between ${note.color || 'bg-yellow-200'}`}>
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-8 h-8 bg-white/30 rounded-full blur-sm"></div>
                        <p className="font-script text-lg md:text-xl text-gray-800 leading-tight">{note.content}</p>
                        <div className="flex justify-between items-end mt-2"><span className="text-[10px] text-gray-600 opacity-70">{new Date(note.createdAt?.toDate()).toLocaleDateString('vi-VN', {day:'2-digit', month:'2-digit'})}</span>{isAdmin && <button onClick={() => onDelete(note.id)} className="text-gray-500 hover:text-red-500"><X size={14}/></button>}</div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
});

const TimelineSection = React.memo(({ memories, isAdmin, onDelete, onAdd, onEdit, themeId }) => {
    const theme = THEMES[themeId];
    const formatDate = (mem) => {
        const start = mem.startDate ? new Date(mem.startDate) : (mem.date ? new Date(mem.date) : new Date());
        const end = mem.endDate ? new Date(mem.endDate) : null;
        const d1 = start.getDate(), m1 = start.getMonth() + 1;
        if (end && start.getTime() !== end.getTime()) return `${d1}/${m1} - ${end.getDate()}/${end.getMonth() + 1}`;
        return `${d1}/${m1}`;
    };

    return (
    <div className="pb-20">
        <div className="flex justify-between items-end mb-10">
            <div><h2 className={`text-3xl md:text-4xl font-serif-display font-bold ${theme.textColor}`}>Dòng Thời Gian</h2><p className={`${theme.id === 'night' ? 'text-slate-400' : 'text-gray-400'} text-sm mt-1`}>Hành trình chúng ta đã đi qua</p></div>
            {isAdmin && <button onClick={onAdd} className={`bg-gradient-to-r ${theme.btnGradient} text-white px-4 py-2 rounded-full font-bold text-sm shadow-lg flex gap-2`}><Plus size={16}/> Thêm</button>}
        </div>
        {memories.map((mem, index) => {
            const images = mem.images || (mem.image ? [mem.image] : []);
            return (
            <motion.div initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} key={mem.id} className={`flex flex-col md:flex-row gap-6 mb-16 items-start ${index % 2 === 0 ? 'md:flex-row-reverse' : ''}`}>
                <div className="w-full md:w-1/2 relative group">
                    <div className={`overflow-hidden rounded-[2rem] shadow-xl border-4 ${theme.id === 'night' ? 'border-slate-700 bg-slate-800' : 'border-white bg-white'} transition-all duration-500`}>
                        {images.length > 0 ? <img src={images[0]} className="w-full h-64 object-cover hover:scale-105 transition-transform" /> : <div className="h-64 bg-gray-200 flex items-center justify-center">No Image</div>}
                        <div className="absolute bottom-4 left-4 text-white text-shadow-sm font-serif-display text-xl md:text-3xl font-bold bg-black/30 px-3 py-1 rounded-full backdrop-blur-sm">{formatDate(mem)}</div>
                    </div>
                </div>
                <div className={`w-full md:w-1/2 ${index % 2 === 0 ? 'md:text-right' : 'md:text-left'}`}>
                    <h3 className={`text-xl md:text-2xl font-bold ${theme.textColor} mb-2 font-serif-display`}>{mem.title}</h3>
                    <p className={`${theme.id === 'night' ? 'text-slate-300 bg-slate-800/50 border-slate-700' : 'text-gray-600 bg-white/50 border-white'} font-light leading-relaxed p-4 rounded-2xl border text-sm md:text-base`}>{mem.description}</p>
                    {isAdmin && <div className={`flex gap-3 mt-2 items-center ${index % 2 === 0 ? 'justify-end' : 'justify-start'}`}><button onClick={() => onEdit(mem)} className={`${theme.accentText} text-xs hover:underline flex items-center gap-1 font-bold`}><PenLine size={14}/> Sửa</button><button onClick={() => onDelete(mem.id)} className={`text-red-400 text-xs hover:underline flex items-center gap-1`}><Trash2 size={14}/> Xóa</button></div>}
                </div>
            </motion.div>
            )
        })}
    </div>
)});

const DiarySection = React.memo(({ diaries, selectedDate, onSelectDate, isAdmin, onDelete, onAdd, onEdit, themeId }) => {
    const theme = THEMES[themeId];
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
    const selectedDiary = diaries.find(d => d.date === selectedDate);
    const moodIcons = { 'happy': <Smile className="text-green-500"/>, 'sad': <Frown className="text-blue-500"/>, 'neutral': <Meh className="text-gray-400"/>, 'love': <Heart className={`${theme.accentText} fill-current`}/> };

    return (
        <div className="flex flex-col md:flex-row gap-8 pb-20">
            <div className="w-full md:w-1/3 space-y-6">
                 <div className={`${theme.id === 'night' ? 'bg-slate-800/60 border-slate-700' : 'bg-white/60 border-white'} p-6 rounded-3xl shadow-sm border backdrop-blur-md`}>
                    <div className={`flex justify-between items-center mb-6 ${theme.textColor}`}><button onClick={()=>setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth()-1)))}><ChevronLeft/></button><span className="font-serif-display font-bold text-lg">Tháng {currentMonth.getMonth()+1}, {currentMonth.getFullYear()}</span><button onClick={()=>setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth()+1)))}><ChevronRight/></button></div>
                    <div className="grid grid-cols-7 gap-2 text-center">
                        {Array.from({length: daysInMonth}, (_,i)=>i+1).map(day => {
                             const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth()+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
                             const hasEntry = diaries.find(d => d.date === dateStr);
                             return (<button key={day} onClick={() => onSelectDate(dateStr)} className={`h-8 w-8 rounded-xl flex items-center justify-center relative text-sm font-medium transition-all ${selectedDate===dateStr ? `bg-gradient-to-r ${theme.btnGradient} text-white shadow-lg` : `${theme.id === 'night' ? 'text-slate-300 hover:bg-slate-700' : 'hover:bg-white/80 text-gray-700'}`}`}>{day}{hasEntry && !selectedDate.includes(String(day)) && <div className="absolute -bottom-1"><Heart size={6} className={`${theme.accentText} fill-current`}/></div>}</button>)
                        })}
                    </div>
                    <button onClick={onAdd} className="w-full mt-6 bg-yellow-400 text-white py-3 rounded-xl font-bold flex justify-center gap-2 shadow-lg"><PenLine size={18}/> Viết Nhật Ký</button>
                 </div>
            </div>
            <div className="w-full md:w-2/3">
                 {selectedDiary ? (
                     <motion.div initial={{opacity:0, x:20}} animate={{opacity:1, x:0}} key={selectedDiary.id} className="bg-[#fffbf0] p-6 md:p-8 rounded-[2rem] border border-yellow-100 shadow-md min-h-[400px] relative diary-paper">
                         <div className="flex justify-between border-b border-yellow-200 pb-4 mb-4"><div><span className="text-xs text-gray-400 uppercase tracking-widest block">Ngày {selectedDiary.date}</span><div className="flex items-center gap-2 mt-1"><span className="font-serif-display text-xl md:text-2xl font-bold text-gray-800">Nhật Ký</span>{moodIcons[selectedDiary.mood]}</div></div>{isAdmin && <div className="flex gap-2"><button onClick={()=>onEdit(selectedDiary)} className="text-gray-300 hover:text-blue-400"><PenLine size={18}/></button><button onClick={()=>onDelete(selectedDiary.id)} className="text-gray-300 hover:text-red-400"><Trash2 size={18}/></button></div>}</div>
                         <p className="font-script text-xl md:text-2xl leading-loose text-gray-700">{selectedDiary.content}</p>
                     </motion.div>
                 ) : <div className={`h-full flex flex-col items-center justify-center text-center p-10 ${theme.id === 'night' ? 'bg-slate-800/30 border-slate-700' : 'bg-white/40 border-gray-300'} border border-dashed rounded-[2rem]`}><BookHeart size={48} className="mb-4 text-gray-300"/><p className="text-gray-500">Chưa có nhật ký cho ngày {selectedDate}</p></div>}
            </div>
        </div>
    )
});

const GallerySection = React.memo(({ photos, albums, isAdmin, onDeletePhoto, onDeleteAlbum, onAddPhoto, onAddAlbum, onEditAlbum, themeId }) => {
    const [selectedItem, setSelectedItem] = useState(null);
    const [viewingAlbumId, setViewingAlbumId] = useState(null); 
    const theme = THEMES[themeId];
    const viewingAlbum = albums.find(a => a.id === viewingAlbumId);
    
    // Lightbox Logic
    const [lightboxImages, setLightboxImages] = useState([]);
    const [lightboxIndex, setLightboxIndex] = useState(0);

    const openLightbox = (images, index) => {
        setLightboxImages(images);
        setLightboxIndex(index);
    };
    const closeLightbox = () => {
        setLightboxImages([]);
    };

    return (
        <div className="pb-20">
             <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
                <div><h2 className={`text-3xl md:text-4xl font-serif-display font-bold ${theme.textColor}`}>Thư Viện Ảnh</h2></div>
                {isAdmin && <div className="flex gap-2"><button onClick={onAddAlbum} className={`bg-white text-gray-700 border border-gray-200 px-4 py-2 rounded-full font-bold text-sm shadow-sm flex gap-2 hover:bg-gray-50`}><FolderPlus size={16}/> Tạo Album</button><button onClick={onAddPhoto} className={`bg-gradient-to-r ${theme.btnGradient} text-white px-4 py-2 rounded-full font-bold text-sm shadow-lg flex gap-2`}><Plus size={16}/> Thêm Ảnh</button></div>}
            </div>
            {albums.length > 0 && <div className="mb-12"><h3 className={`text-xl font-bold mb-4 ${theme.textColor} flex items-center gap-2`}><FolderHeart className={theme.accentText} size={20} /> Albums</h3><div className="grid grid-cols-2 md:grid-cols-4 gap-4">{albums.map(album => (<motion.div whileHover={{ scale: 1.02 }} key={album.id} onClick={() => setViewingAlbumId(album.id)} className={`cursor-pointer rounded-2xl overflow-hidden border ${theme.id === 'night' ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-100'} shadow-md group relative aspect-square`}>{/* Cover logic */}<div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent flex flex-col justify-end p-4"><h4 className="text-white font-bold truncate">{album.title}</h4></div></motion.div>))}</div></div>}
            <div className="mb-4"><h3 className={`text-xl font-bold mb-4 ${theme.textColor} flex items-center gap-2`}><ImageIcon className={theme.accentText} size={20} /> Tất Cả Ảnh</h3></div>
            <div className="masonry-grid">{photos.map((photo, index) => (<motion.div whileHover={{ y: -5 }} onClick={() => openLightbox(photos.map(p=>p.url), index)} key={photo.id} className="masonry-item relative group cursor-pointer rounded-2xl overflow-hidden shadow-md"><img src={photo.url} className="w-full h-auto object-cover"/><div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white gap-2"><ZoomIn size={24} />{isAdmin && <button onClick={(e) => { e.stopPropagation(); onDeletePhoto(photo.id); }} className="bg-red-500 p-2 rounded-full"><Trash2 size={16}/></button>}</div></motion.div>))}</div>
            
            <AnimatePresence>{viewingAlbum && (<motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 z-[200] bg-black/95 flex flex-col"><div className="p-4 flex justify-between text-white bg-black/50 backdrop-blur-md"><div className="flex gap-3"><button onClick={() => setViewingAlbumId(null)}><ChevronLeft/></button><div><h3 className="font-bold">{viewingAlbum.title}</h3></div></div><div className="flex gap-2">{isAdmin && (<><button onClick={() => onEditAlbum(viewingAlbum)}><Edit size={16}/></button><button onClick={() => { if(confirm('Xóa album?')) { onDeleteAlbum(viewingAlbum.id); setViewingAlbumId(null); }}}><Trash2 size={20}/></button></>)}<button onClick={() => setViewingAlbumId(null)}><X/></button></div></div><div className="flex-1 overflow-y-auto p-4"><div className="grid grid-cols-2 md:grid-cols-4 gap-4">{viewingAlbum.images?.map((img, idx) => (<motion.div key={idx} onClick={() => openLightbox(viewingAlbum.images, idx)} className="rounded-xl overflow-hidden cursor-pointer"><img src={img} className="w-full h-full object-cover" /></motion.div>))}</div></div></motion.div>)}</AnimatePresence>
            
            {lightboxImages.length > 0 && <Lightbox images={lightboxImages} initialIndex={lightboxIndex} onClose={closeLightbox} />}
        </div>
    )
});

const LeafletMapComponent = React.memo(({ pins, isAdmin, onDelete, onAdd, themeId, theme }) => {
    const mapRef = useRef(null);
    useEffect(() => {
        if (typeof window !== 'undefined' && window.L) {
             const map = window.L.map(mapRef.current).setView([21.0285, 105.8542], 13);
             window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
             pins.forEach(pin => {
                 if(pin.lat && pin.lng) {
                     window.L.marker([pin.lat, pin.lng]).addTo(map).bindPopup(pin.title);
                 }
             });
             map.on('click', (e) => { if(isAdmin) onAdd(e.latlng); });
             return () => map.remove();
        }
    }, [pins, isAdmin]);
    return <div ref={mapRef} className="w-full h-96 rounded-3xl z-0 overflow-hidden relative shadow-lg bg-gray-100">{!mapRef.current && <div className="absolute inset-0 flex items-center justify-center text-gray-400">Loading Map... (Require Leaflet JS)</div>}</div>;
});

const MapSection = React.memo(({ pins, isAdmin, onDelete, onAdd, themeId }) => {
    const theme = THEMES[themeId];
    const handleNewPinAdd = useCallback(({ lat, lng }) => { onAdd({ lat, lng }); }, [onAdd]);
    const newPins = pins.filter(p => p.lat && p.lng);
    return (
        <div className="pb-20">
             <div className="mb-8"><h2 className={`text-3xl font-serif-display font-bold ${theme.textColor}`}>Bản Đồ Tình Yêu</h2></div>
            <LeafletMapComponent pins={newPins} isAdmin={isAdmin} onDelete={(id) => onDelete(id)} onAdd={handleNewPinAdd} themeId={themeId} theme={theme}/>
             <script src="https://unpkg.com/leaflet@1.7.1/dist/leaflet.js" async />
        </div>
    )
});

const LoveBoxSection = React.memo(({ capsules, coupons, isAdmin, onDeleteCapsule, onAddCapsule, onAddCoupon, onDeleteCoupon, onUseCoupon, themeId }) => {
    const theme = THEMES[themeId];
    return (
        <div className="pb-20 space-y-16">
            <div>
                 <div className="flex justify-between items-end mb-8"><div><h2 className={`text-3xl font-bold ${theme.textColor}`}>Love Coupons</h2></div>{isAdmin && <button onClick={onAddCoupon} className={`bg-gradient-to-r ${theme.btnGradient} text-white px-4 py-2 rounded-full font-bold text-sm shadow-lg flex gap-2`}><Plus size={16}/> Tạo Voucher</button>}</div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">{coupons.map(coupon => (<div key={coupon.id} className="relative group overflow-hidden rounded-2xl bg-white shadow-xl border border-gray-100 transform transition-all hover:scale-[1.02] duration-300"><div className={`h-32 ${coupon.isUsed ? 'bg-gray-300' : 'bg-gradient-to-br from-rose-400 to-red-500'} relative p-4 flex items-center justify-center overflow-hidden`}><Gift className={`w-14 h-14 text-white drop-shadow-md ${coupon.isUsed ? 'opacity-50' : 'animate-pulse'}`} />{coupon.isUsed && <div className="absolute inset-0 flex items-center justify-center bg-black/10 backdrop-blur-[1px]"><div className="border-4 border-gray-600 text-gray-700 px-6 py-2 font-black text-2xl uppercase tracking-widest -rotate-12 rounded-lg bg-white/40 shadow-lg">Đã Dùng</div></div>}</div><div className="p-6 text-center"><h3 className="font-bold text-xl text-gray-800 mb-2">{coupon.title}</h3><p className="text-sm text-gray-500 mb-6">{coupon.description}</p>{!coupon.isUsed ? <button onClick={() => onUseCoupon(coupon.id)} className="w-full py-3 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 text-white font-bold shadow-lg hover:shadow-xl hover:bg-rose-600 transition-all flex items-center justify-center gap-2 active:scale-95"><Sparkles size={16}/> Sử Dụng Ngay</button> : <div className="w-full py-3 rounded-xl bg-gray-100 text-gray-400 font-bold text-xs uppercase cursor-not-allowed border border-gray-200">Hết Hiệu Lực</div>}</div>{isAdmin && <button onClick={(e) => {e.stopPropagation(); onDeleteCoupon(coupon.id)}} className="absolute top-2 right-2 p-2 bg-black/20 text-white hover:bg-red-500 rounded-full transition-colors z-10"><Trash2 size={16}/></button>}</div>))}</div>
            </div>
             <div>
                 <div className="flex justify-between items-end mb-8"><div><h2 className={`text-3xl font-bold ${theme.textColor}`}>Time Capsule</h2></div>{isAdmin && <button onClick={onAddCapsule} className={`bg-gradient-to-r ${theme.btnGradient} text-white px-4 py-2 rounded-full font-bold text-sm shadow-lg flex gap-2`}><Plus size={16}/> Gửi Thư</button>}</div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">{capsules.map(cap => { const unlock = new Date(cap.unlockDate); const isLocked = unlock > new Date(); return (<div key={cap.id} className={`p-6 rounded-[2rem] border relative overflow-hidden ${isLocked ? `bg-gray-50 border-gray-200 text-gray-500` : `bg-white ${theme.borderColor} shadow-sm`}`}><div className="flex justify-between mb-4"><div className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${isLocked ? 'bg-gray-200 text-gray-500' : `${theme.softBg} ${theme.accentText}`}`}>{isLocked ? 'Locked' : 'Open'}</div>{isAdmin && <button onClick={()=>onDeleteCapsule(cap.id)}><Trash2 size={16} className="text-gray-300 hover:text-red-400"/></button>}</div><h4 className={`font-bold text-lg mb-1 ${isLocked ? 'text-gray-500' : 'text-gray-800'}`}>{cap.title}</h4><p className="text-xs text-gray-400 mb-4">Từ: {cap.sender}</p>{isLocked ? <div className="flex items-center gap-2 text-sm text-gray-500 bg-white/50 p-3 rounded-xl border"><Lock size={14}/> <span>Mở: {cap.unlockDate}</span></div> : <div className={`${theme.softBg} p-4 rounded-xl text-gray-700 italic text-sm`}>"{cap.content}"</div>}</div>)})}</div>
            </div>
        </div>
    )
});

const QuizGame = React.memo(({ quizzes, theme }) => {
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [score, setScore] = useState(0);
    const [showScore, setShowScore] = useState(false);
    const [selectedAnswer, setSelectedAnswer] = useState(null);
    const [isCorrect, setIsCorrect] = useState(null);

    const handleAnswerOptionClick = (index) => {
        if(selectedAnswer !== null) return;
        setSelectedAnswer(index);
        const correct = index === parseInt(quizzes[currentQuestion].correctAnswer);
        setIsCorrect(correct);
        if (correct) setScore(score + 1);
        setTimeout(() => {
            const nextQuestion = currentQuestion + 1;
            if (nextQuestion < quizzes.length) {
                setCurrentQuestion(nextQuestion);
                setSelectedAnswer(null);
                setIsCorrect(null);
            } else {
                setShowScore(true);
            }
        }, 1500);
    };

    const resetQuiz = () => {
        setCurrentQuestion(0);
        setScore(0);
        setShowScore(false);
        setSelectedAnswer(null);
        setIsCorrect(null);
    };

    if (quizzes.length === 0) return <div className={`text-center py-10 ${theme.textColor}`}>Chưa có câu hỏi nào. Hãy thêm ở chế độ Admin!</div>;

    return (
        <div className={`max-w-2xl mx-auto p-6 md:p-8 rounded-[2rem] ${theme.id === 'night' ? 'bg-slate-800/80 border-slate-700' : 'bg-white/90 border-white'} border shadow-2xl backdrop-blur-xl`}>
            {showScore ? (
                <div className="text-center py-12 flex flex-col items-center">
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="mb-6 relative"><div className={`absolute inset-0 bg-gradient-to-r ${theme.btnGradient} rounded-full blur-xl opacity-50`}></div><div className="relative bg-white rounded-full p-6 shadow-xl"><Heart size={64} className="text-rose-500 fill-rose-500 animate-pulse" /></div></motion.div>
                    <h2 className={`text-4xl font-serif-display font-bold mb-2 ${theme.textColor}`}>Kết Quả</h2>
                    <div className={`text-8xl font-black mb-4 bg-clip-text text-transparent bg-gradient-to-br ${theme.btnGradient} drop-shadow-sm`}>{Math.round((score / quizzes.length) * 100)}%</div>
                    <button onClick={resetQuiz} className={`px-8 py-4 rounded-full bg-gradient-to-r ${theme.btnGradient} text-white font-bold shadow-lg flex items-center gap-3 text-lg`}><RefreshCw size={20} /> Chơi Lại</button>
                </div>
            ) : (
                <div className="relative">
                    <div className="w-full h-2 bg-gray-100 rounded-full mb-8 overflow-hidden"><motion.div className={`h-full bg-gradient-to-r ${theme.btnGradient}`} initial={{ width: 0 }} animate={{ width: `${((currentQuestion + 1) / quizzes.length) * 100}%` }}></motion.div></div>
                    <div className="flex justify-between items-center mb-6"><span className={`px-4 py-1.5 rounded-full bg-gray-100 text-xs font-bold uppercase tracking-wider text-gray-500`}>Câu hỏi {currentQuestion + 1} / {quizzes.length}</span><div className="flex items-center gap-2"><span className="text-sm font-bold text-gray-400">Điểm:</span><span className={`text-xl font-black ${theme.accentText}`}>{score}</span></div></div>
                    <AnimatePresence mode='wait'><motion.div key={currentQuestion} initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -50, opacity: 0 }} transition={{ duration: 0.3 }}><h3 className={`text-2xl md:text-3xl font-bold mb-8 ${theme.textColor} font-serif-display leading-snug min-h-[80px]`}>{quizzes[currentQuestion].question}</h3><div className="grid grid-cols-1 md:grid-cols-2 gap-4">{quizzes[currentQuestion].options.map((option, index) => { let btnClass = "bg-white hover:border-rose-300 border-gray-100"; let icon = null; if (selectedAnswer === index) { if (isCorrect) { btnClass = "bg-green-50 border-green-500 ring-2 ring-green-200"; icon = <CheckCircle className="text-green-500" size={24} />; } else { btnClass = "bg-red-50 border-red-500 ring-2 ring-red-200"; icon = <XCircle className="text-red-500" size={24} />; } } else if (selectedAnswer !== null && index === parseInt(quizzes[currentQuestion].correctAnswer)) { btnClass = "bg-green-50 border-green-500 opacity-60"; icon = <CheckCircle className="text-green-500" size={20} />; } else if (theme.id === 'night') { btnClass = "bg-slate-700 border-slate-600 text-slate-200 hover:bg-slate-600"; } return (<button key={index} onClick={() => handleAnswerOptionClick(index)} disabled={selectedAnswer !== null} className={`relative w-full p-6 rounded-2xl text-left border-2 transition-all duration-200 flex justify-between items-center group shadow-sm hover:shadow-md ${btnClass}`}><span className={`text-base font-medium ${selectedAnswer === index ? 'font-bold' : ''}`}>{option}</span>{icon || <div className={`w-6 h-6 rounded-full border-2 border-gray-200 group-hover:border-rose-300 transition-colors ${selectedAnswer !== null ? 'opacity-0' : ''}`} />}</button>); })}</div></motion.div></AnimatePresence>
                </div>
            )}
        </div>
    );
});

const DecisionWheel = React.memo(({ theme }) => {
    const [optionsInput, setOptionsInput] = useState("Phở, Lẩu, Nướng, Sushi, Pizza, Cơm nhà");
    const [segments, setSegments] = useState([]);
    const [isSpinning, setIsSpinning] = useState(false);
    const [rotation, setRotation] = useState(0);
    const [winner, setWinner] = useState(null);

    useEffect(() => {
        const list = optionsInput.split(/[,\n]+/).map(s => s.trim()).filter(s => s);
        setSegments(list.length > 0 ? list : ["Chưa có lựa chọn", "Thêm lựa chọn"]);
    }, []);

    const handleInputChange = (e) => {
        const val = e.target.value;
        setOptionsInput(val);
        const list = val.split(/[,\n]+/).map(s => s.trim()).filter(s => s);
        setSegments(list.length > 0 ? list : ["Chưa có lựa chọn", "Thêm lựa chọn"]);
    };

    const spin = () => {
        if (isSpinning || segments.length < 2) return;
        setIsSpinning(true); setWinner(null);
        const randomSpins = 360 * (5 + Math.random() * 5);
        const randomOffset = Math.random() * 360;
        const totalRotation = rotation + randomSpins + randomOffset;
        setRotation(totalRotation);
        setTimeout(() => {
            setIsSpinning(false);
            const normalizedRotation = totalRotation % 360;
            const winningIndex = Math.floor(((360 - (totalRotation % 360)) % 360) / (360 / segments.length));
            setWinner(segments[winningIndex >= 0 ? winningIndex % segments.length : 0]);
        }, 4000);
    };

    const colors = theme.wheelColors || ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#F1948A', '#82E0AA', '#85C1E9'];
    const getSegmentPath = (index, total) => {
        const startAngle = (index * 360) / total;
        const endAngle = ((index + 1) * 360) / total;
        const x1 = 50 + 50 * Math.cos(Math.PI * startAngle / 180);
        const y1 = 50 + 50 * Math.sin(Math.PI * startAngle / 180);
        const x2 = 50 + 50 * Math.cos(Math.PI * endAngle / 180);
        const y2 = 50 + 50 * Math.sin(Math.PI * endAngle / 180);
        return `M50,50 L${x1},${y1} A50,50 0 0,1 ${x2},${y2} Z`;
    };

    return (
        <div className={`p-6 md:p-10 rounded-[3rem] ${theme.id === 'night' ? 'bg-slate-800/80 border-slate-700' : 'bg-white/80 border-white'} border backdrop-blur-xl shadow-2xl flex flex-col lg:flex-row gap-12 items-center`}>
            <div className="w-full lg:w-1/3 flex flex-col gap-6">
                <div><h3 className={`text-3xl font-bold font-serif-display ${theme.textColor} mb-2`}>Vòng Quay May Mắn</h3></div>
                <div className="relative group"><div className={`absolute -inset-1 bg-gradient-to-r ${theme.btnGradient} rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-200`}></div><textarea className={`relative w-full p-5 rounded-xl text-sm font-medium ${theme.id==='night' ? 'bg-slate-900 text-white border-slate-600' : 'bg-white text-gray-700 border-gray-200'} border outline-none focus:ring-2 focus:ring-rose-400 resize-none shadow-inner`} rows={6} value={optionsInput} onChange={handleInputChange} placeholder="Phở, Bún chả, Pizza..." /></div>
                <button onClick={spin} disabled={isSpinning || segments.length < 2} className={`w-full py-4 rounded-2xl bg-gradient-to-r ${theme.btnGradient} text-white font-bold text-lg shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-3 relative overflow-hidden`}>{isSpinning && <span className="absolute inset-0 bg-white/20 animate-pulse"></span>}{isSpinning ? <Loader2 className="animate-spin" size={24}/> : <RefreshCw size={24}/>} {isSpinning ? "Đang quay..." : "QUAY NGAY"}</button>
            </div>
            <div className="w-full lg:w-2/3 flex flex-col items-center justify-center relative min-h-[400px]">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-4 z-20 filter drop-shadow-lg"><div className="w-0 h-0 border-l-[20px] border-l-transparent border-r-[20px] border-r-transparent border-t-[40px] border-t-red-500"></div></div>
                <div className="relative p-2 rounded-full bg-white shadow-2xl"><div className="absolute inset-0 rounded-full border-[8px] border-gray-200 border-dashed animate-spin-slow opacity-30"></div><motion.div className="relative w-72 h-72 md:w-96 md:h-96 rounded-full overflow-hidden border-4 border-white shadow-inner" animate={{ rotate: rotation }} transition={{ duration: 4, ease: [0.15, 0.85, 0.35, 1] }} style={{ transformOrigin: 'center' }}><svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">{segments.map((seg, i) => (<path key={i} d={getSegmentPath(i, segments.length)} fill={colors[i % colors.length]} stroke="white" strokeWidth="0.5" />))}</svg>{segments.map((seg, i) => { const angle = 360 / segments.length; const rotate = angle * i + angle / 2; return (<div key={i} className="absolute top-0 left-0 w-full h-full flex justify-center pt-6 pointer-events-none" style={{ transform: `rotate(${rotate}deg)` }}><span className="text-[10px] md:text-xs font-bold text-white uppercase tracking-wider drop-shadow-md truncate max-w-[80px] md:max-w-[100px] origin-top" style={{ writingMode: 'vertical-rl', textOrientation: 'mixed', height: '40%' }}>{seg}</span></div>); })}</motion.div><div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-white rounded-full shadow-lg flex items-center justify-center z-10 border-4 border-gray-100"><StarIcon size={24} className="text-yellow-400 fill-current" /></div></div>
                <AnimatePresence>{winner && (<motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }} className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none"><div className="bg-white/95 backdrop-blur-xl p-8 rounded-[2rem] shadow-2xl text-center border-4 border-rose-200 transform rotate-0 max-w-[90%] pointer-events-auto"><div className="text-4xl mb-2 animate-bounce">🎉</div><p className="text-xs uppercase text-gray-400 font-bold mb-2 tracking-widest">Định mệnh đã chọn</p><h4 className="text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-rose-500 to-orange-500 font-serif-display mb-6">{winner}</h4><button onClick={() => setWinner(null)} className="px-6 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-full font-bold text-sm transition-colors">Đóng</button></div></motion.div>)}</AnimatePresence>
            </div>
        </div>
    );
});

const GamesSection = React.memo(({ quizzes, isAdmin, onDeleteQuiz, onAddQuiz, themeId }) => {
    const theme = THEMES[themeId];
    return (
        <div className="pb-20 space-y-12">
            <div><div className="flex justify-between items-end mb-8"><div><h2 className={`text-3xl md:text-4xl font-serif-display font-bold ${theme.textColor}`}>Thấu Hiểu</h2><p className={`${theme.id === 'night' ? 'text-slate-400' : 'text-gray-400'} text-sm mt-1`}>Trắc nghiệm tình yêu</p></div>{isAdmin && <button onClick={onAddQuiz} className={`bg-gradient-to-r ${theme.btnGradient} text-white px-4 py-2 rounded-full font-bold text-sm shadow-lg flex gap-2`}><Plus size={16}/> Tạo Câu Hỏi</button>}</div><QuizGame quizzes={quizzes} theme={theme} />{isAdmin && quizzes.length > 0 && (<div className="mt-8"><h4 className={`text-sm font-bold mb-4 opacity-70 ${theme.textColor}`}>Danh sách câu hỏi (Admin):</h4><div className="space-y-2">{quizzes.map((q, i) => (<div key={q.id} className={`flex justify-between items-center p-3 rounded-lg ${theme.id==='night'?'bg-slate-800':'bg-white'} border border-gray-100 text-sm`}><span className="truncate flex-1 text-gray-600">{i+1}. {q.question}</span><button onClick={() => onDeleteQuiz(q.id)} className="text-red-400 hover:text-red-600 ml-4"><Trash2 size={14}/></button></div>))}</div></div>)}</div>
            <div><div className="mb-8"><h2 className={`text-3xl md:text-4xl font-serif-display font-bold ${theme.textColor}`}>Quyết Định</h2><p className={`${theme.id === 'night' ? 'text-slate-400' : 'text-gray-400'} text-sm mt-1`}>Để định mệnh sắp đặt</p></div><DecisionWheel theme={theme} /></div>
        </div>
    )
});

// Reuseable component for Tab Transitions
const TabContent = ({ children, tabKey }) => (
    <motion.div
        key={tabKey}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 1.05 }}
        transition={{ duration: 0.2 }}
        className="w-full"
    >
        {children}
    </motion.div>
);

// Loading Screen Component
const PageLoader = () => (
    <div className="fixed inset-0 bg-white z-[9999] flex flex-col items-center justify-center">
        <motion.div 
            animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }} 
            transition={{ repeat: Infinity, duration: 2 }}
        >
            <Heart size={64} className="text-rose-500 fill-rose-500" />
        </motion.div>
        <p className="mt-4 text-rose-400 font-bold tracking-widest text-sm animate-pulse">LOADING LOVE...</p>
    </div>
);


export default function App() {
  const [user, setUser] = useState(null);
  const [appUnlocked, setAppUnlocked] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [activeTab, setActiveTab] = useState('home');
  const [currentThemeId, setCurrentThemeId] = useState('default');
  const [showThemePicker, setShowThemePicker] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true); 
  const [toast, setToast] = useState(null); // Toast state
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, title: '', message: '', onConfirm: () => {} }); // Confirm Modal State

  // App Config State
  const [appConfig, setAppConfig] = useState({
      coupleName: "Our Love Story",
      startDate: "2024-02-14",
      musicUrl: ""
  });
  const [showSettings, setShowSettings] = useState(false);
  const [currentGreeting, setCurrentGreeting] = useState('');

  // Data States
  const [memories, setMemories] = useState([]);
  const [diaries, setDiaries] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [albums, setAlbums] = useState([]); 
  const [pins, setPins] = useState([]);
  const [capsules, setCapsules] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [notes, setNotes] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [bucketList, setBucketList] = useState([]);

  // Modal States
  const [modalType, setModalType] = useState(null);
  const [tempCoords, setTempCoords] = useState(null);
  const [selectedDiaryDate, setSelectedDiaryDate] = useState(new Date().toISOString().split('T')[0]);
  const [editingItem, setEditingItem] = useState(null);

  // Helper for Toasts
  const showToast = useCallback((message, type = 'success') => {
      setToast({ message, type });
  }, []);

  // Helper for Confirms
  const showConfirm = useCallback((title, message, onConfirm) => {
      setConfirmModal({ isOpen: true, title, message, onConfirm });
  }, []);


  useEffect(() => {
    const initAuth = async () => {
        await signInAnonymously(auth);
    };
    initAuth();
    return onAuthStateChanged(auth, (u) => setUser(u));
  }, []);

  useEffect(() => {
      const seasonalTheme = getSeasonalThemeId();
      setCurrentThemeId(seasonalTheme);
      setCurrentGreeting(getGreeting());
      setTimeout(() => setInitialLoading(false), 1500);
  }, []);

  useEffect(() => {
    if (!user) return;
    const path = (col) => collection(db, col);
    
    const configRef = doc(db, 'config', 'main');
    const unsubConfig = onSnapshot(configRef, (doc) => {
        if(doc.exists()) {
            setAppConfig(doc.data());
        }
    });

    const unsubs = [
        unsubConfig,
        onSnapshot(query(path('memories')), s => setMemories(s.docs.map(d=>({...d.data(), id:d.id})).sort((a,b)=>new Date(a.startDate || a.date)-new Date(b.startDate || b.date)))),
        onSnapshot(query(path('diaries')), s => setDiaries(s.docs.map(d=>({...d.data(), id:d.id})).sort((a,b)=>new Date(b.date)-new Date(a.date)))),
        onSnapshot(query(path('photos')), s => setPhotos(s.docs.map(d=>({...d.data(), id:d.id})).sort((a,b)=>b.createdAt-a.createdAt))),
        onSnapshot(query(path('albums')), s => setAlbums(s.docs.map(d=>({...d.data(), id:d.id})).sort((a,b)=>b.createdAt-a.createdAt))),
        onSnapshot(query(path('pins')), s => setPins(s.docs.map(d=>({...d.data(), id:d.id})))),
        onSnapshot(query(path('capsules')), s => setCapsules(s.docs.map(d=>({...d.data(), id:d.id})).sort((a,b)=>new Date(a.unlockDate)-new Date(b.unlockDate)))),
        onSnapshot(query(path('coupons')), s => setCoupons(s.docs.map(d=>({...d.data(), id:d.id})).sort((a,b)=>a.createdAt-b.createdAt))),
        onSnapshot(query(path('notes')), s => setNotes(s.docs.map(d=>({...d.data(), id:d.id})).sort((a,b)=>b.createdAt-a.createdAt))),
        onSnapshot(query(path('quizzes')), s => setQuizzes(s.docs.map(d=>({...d.data(), id:d.id})).sort((a,b)=>a.createdAt-b.createdAt))),
        onSnapshot(query(path('bucketList')), s => setBucketList(s.docs.map(d=>({...d.data(), id:d.id})).sort((a,b)=>a.createdAt-b.createdAt))),
    ];
    return () => unsubs.forEach(u => u());
  }, [user]);

  // Handlers
  const addItem = useCallback(async (col, data) => {
      if(!auth.currentUser) return;
      try {
        await addDoc(collection(db, col), {...data, createdAt: serverTimestamp()});
        setModalType(null);
        showToast('Thêm thành công!');
      } catch(e) { showToast('Lỗi: ' + e.message, 'error'); }
  }, [showToast]);

  const deleteItem = useCallback((col, id) => {
      showConfirm('Xóa Dữ Liệu', 'Bạn có chắc chắn muốn xóa mục này không?', async () => {
         try {
             await deleteDoc(doc(db, col, id));
             showToast('Đã xóa thành công!');
         } catch(e) { showToast('Lỗi xóa: ' + e.message, 'error'); }
      });
  }, [showConfirm, showToast]);

  const updateItem = useCallback(async (col, id, data) => {
      try {
          await updateDoc(doc(db, col, id), data);
          setModalType(null);
          showToast('Cập nhật thành công!');
      } catch(e) { showToast('Lỗi cập nhật: ' + e.message, 'error'); }
  }, [showToast]);

  const handleMemorySubmit = useCallback(async (data) => {
      if (editingItem) await updateItem('memories', editingItem.id, data);
      else await addItem('memories', data);
      setEditingItem(null); 
  }, [editingItem, updateItem, addItem]);
  
  const handleDiarySubmit = useCallback(async (data) => {
      if (editingItem) await updateItem('diaries', editingItem.id, data);
      else await addItem('diaries', data);
      setEditingItem(null);
  }, [editingItem, updateItem, addItem]);

  const handleAlbumSubmit = useCallback(async (data) => {
      if (editingItem) await updateItem('albums', editingItem.id, data);
      else await addItem('albums', data);
      setEditingItem(null);
  }, [editingItem, updateItem, addItem]);

  const saveSettings = async (newConfig) => {
      if(!user) return;
      try {
          const configRef = doc(db, 'config', 'main');
          await setDoc(configRef, newConfig, { merge: true });
          setShowSettings(false);
          showToast('Đã lưu cài đặt!');
      } catch (e) {
          showToast('Lỗi lưu cài đặt: ' + e.message, 'error');
      }
  };

  const theme = THEMES[currentThemeId];

  // Helper to render content based on active tab with AnimatePresence
  const renderTabContent = () => {
      switch (activeTab) {
        case 'home':
            return (
                <TabContent tabKey="home">
                    <DayCounter themeId={currentThemeId} startDateStr={appConfig.startDate} />
                    <OnThisDayWidget memories={memories} diaries={diaries} theme={theme} />
                    <BucketListSection items={bucketList} isAdmin={isAdminMode} onAdd={(d)=>addItem('bucketList', d)} onDelete={(id)=>deleteItem('bucketList', id)} onToggle={(id, val)=>updateItem('bucketList', id, {isDone: val})} theme={theme} />
                    <StickyNotesSection notes={notes} isAdmin={isAdminMode} onDelete={(id)=>deleteItem('notes', id)} onAdd={()=>setModalType('note')} themeId={currentThemeId} coupleName={appConfig.coupleName} />
                    <TimelineSection 
                        memories={memories} 
                        isAdmin={isAdminMode} 
                        onDelete={(id)=>deleteItem('memories', id)} 
                        onAdd={() => { setEditingItem(null); setModalType('memory'); }}
                        onEdit={(item) => { setEditingItem(item); setModalType('memory'); }}
                        themeId={currentThemeId} 
                    />
                </TabContent>
            );
        case 'diary':
            return (
                <TabContent tabKey="diary">
                    <DiarySection 
                        diaries={diaries} 
                        selectedDate={selectedDiaryDate} 
                        onSelectDate={setSelectedDiaryDate} 
                        isAdmin={isAdminMode} 
                        onDelete={(id)=>deleteItem('diaries', id)} 
                        onAdd={()=>{ setEditingItem(null); setModalType('diary'); }} 
                        onEdit={(item) => { setEditingItem(item); setModalType('diary'); }}
                        themeId={currentThemeId} 
                    />
                </TabContent>
            );
        case 'gallery':
            return (
                <TabContent tabKey="gallery">
                    <GallerySection 
                        photos={photos} 
                        albums={albums}
                        isAdmin={isAdminMode} 
                        onDeletePhoto={(id)=>deleteItem('photos', id)} 
                        onDeleteAlbum={(id)=>deleteItem('albums', id)}
                        onAddPhoto={()=>setModalType('photo')} 
                        onAddAlbum={()=>{ setEditingItem(null); setModalType('album'); }}
                        onEditAlbum={(album) => { setEditingItem(album); setModalType('album'); }}
                        themeId={currentThemeId} 
                    />
                </TabContent>
            );
        case 'map':
            return (
                <TabContent tabKey="map">
                    <MapSection pins={pins} isAdmin={isAdminMode} onDelete={(id)=>deleteItem('pins', id)} onAdd={(coords)=>{setTempCoords(coords); setModalType('pin')}} themeId={currentThemeId} />
                </TabContent>
            );
        case 'box':
            return (
                <TabContent tabKey="box">
                     <LoveBoxSection capsules={capsules} coupons={coupons} isAdmin={isAdminMode} onDeleteCapsule={(id)=>deleteItem('capsules', id)} onAddCapsule={()=>setModalType('capsule')} onDeleteCoupon={(id)=>deleteItem('coupons', id)} onAddCoupon={()=>setModalType('coupon')} onUseCoupon={(id)=>updateItem('coupons', id, {isUsed: true})} themeId={currentThemeId} />
                </TabContent>
            );
        case 'games':
            return (
                <TabContent tabKey="games">
                     <GamesSection quizzes={quizzes} isAdmin={isAdminMode} onDeleteQuiz={(id)=>deleteItem('quizzes', id)} onAddQuiz={()=>setModalType('quiz')} themeId={currentThemeId} />
                </TabContent>
            );
        default: return null;
      }
  };

  if (initialLoading) return <PageLoader />;

  return (
    <div className="font-body text-gray-800 selection:bg-rose-200">
      <GlobalStyles />
      {!appUnlocked ? (
        <LoginScreen onLogin={() => setAppUnlocked(true)} themeId={currentThemeId} coupleName={appConfig.coupleName} />
      ) : (
        <div className={`min-h-screen bg-gradient-to-br ${theme.bgGradient} relative overflow-x-hidden pb-24 transition-colors duration-700`}>
          <FloatingParticles theme={currentThemeId} />
          <RealMusicPlayer themeId={currentThemeId} customMusicUrl={appConfig.musicUrl} />

          <header className="fixed top-6 inset-x-0 z-40 flex justify-center pointer-events-none">
            <div className={`glass-panel ${theme.id === 'night' ? 'dark-glass' : ''} px-6 py-3 rounded-full flex items-center gap-6 shadow-lg pointer-events-auto`}>
                <span className={`font-script text-2xl font-bold ${theme.id === 'night' ? 'text-white' : 'text-gray-800'} pr-4 border-r border-white/20`}>
                    {appConfig.coupleName}
                </span>
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <button onClick={() => setShowThemePicker(!showThemePicker)} className={`p-2 rounded-full ${theme.id === 'night' ? 'text-slate-300 hover:text-white' : 'text-gray-500 hover:text-rose-500'} hover:bg-white/10`}><Palette size={16}/></button>
                        <AnimatePresence>
                            {showThemePicker && (
                                <motion.div initial={{opacity:0, y:-10}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-10}} className="absolute top-full left-1/2 -translate-x-1/2 mt-4 bg-white p-3 rounded-2xl shadow-xl border border-gray-100 flex flex-col gap-2 min-w-[140px]">
                                    {Object.values(THEMES).map(t => (
                                        <button key={t.id} onClick={() => {setCurrentThemeId(t.id); setShowThemePicker(false)}} className={`text-left px-3 py-2 rounded-xl text-sm font-bold flex items-center gap-2 ${currentThemeId === t.id ? 'bg-gray-100 text-gray-900' : 'text-gray-500 hover:bg-gray-50'}`}>
                                            <span>{t.particles[0]}</span> {t.name}
                                        </button>
                                    ))}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                    {isAdminMode && (
                        <button onClick={() => setShowSettings(true)} className={`p-2 rounded-full ${theme.id === 'night' ? 'text-slate-300 hover:text-white' : 'text-gray-500 hover:text-rose-500'} hover:bg-white/10`}>
                            <Settings size={16}/>
                        </button>
                    )}
                    <button onClick={() => setIsAdminMode(!isAdminMode)} className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full transition-all ${isAdminMode ? `bg-gradient-to-r ${theme.btnGradient} text-white` : `${theme.id === 'night' ? 'text-slate-300 hover:text-white' : 'text-gray-500 hover:text-gray-800'}`}`}>{isAdminMode ? 'Admin On' : 'Admin'}</button>
                    <button onClick={() => setAppUnlocked(false)} className={`p-2 rounded-full ${theme.id === 'night' ? 'text-slate-300 hover:text-white' : 'text-gray-400 hover:text-rose-500'} hover:bg-white/10`}><LogOut size={16}/></button>
                </div>
            </div>
          </header>

          <main className="max-w-5xl mx-auto px-6 pt-32 relative z-10 min-h-[80vh]">
            <AnimatePresence mode='wait'>
                {renderTabContent()}
            </AnimatePresence>
          </main>

          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40">
               <div className={`glass-panel ${theme.id === 'night' ? 'dark-glass' : ''} px-2 py-2 rounded-full flex items-center gap-1 shadow-2xl overflow-hidden relative`}>
                   <LayoutGroup>
                       {[
                           {id: 'home', icon: <Home size={20}/>}, 
                           {id: 'diary', icon: <BookHeart size={20}/>}, 
                           {id: 'gallery', icon: <ImageIcon size={20}/>}, 
                           {id: 'map', icon: <MapPin size={20}/>}, 
                           {id: 'box', icon: <Ticket size={20}/>},
                           {id: 'games', icon: <Gamepad2 size={20}/>} 
                       ].map(tab => {
                           const isActive = activeTab === tab.id;
                           return (
                               <button 
                                 key={tab.id} 
                                 onClick={() => setActiveTab(tab.id)} 
                                 className="relative p-3 rounded-full transition-colors z-0"
                               >
                                   {isActive && (
                                       <motion.div
                                           layoutId="activeTabPill"
                                           className={`absolute inset-0 rounded-full bg-gradient-to-r ${theme.btnGradient} -z-10`}
                                           transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                       />
                                   )}
                                   <span className={`relative z-10 ${isActive ? 'text-white' : (theme.id === 'night' ? 'text-slate-400 hover:text-white' : 'text-gray-400 hover:text-gray-600')}`}>
                                       {tab.icon}
                                   </span>
                               </button>
                           );
                       })}
                   </LayoutGroup>
               </div>
          </div>

          <SimpleInputModal 
            isOpen={modalType === 'memory'} 
            onClose={()=>{setModalType(null); setEditingItem(null);}} 
            title={editingItem ? "Chỉnh Sửa Kỷ Niệm" : "Kỷ Niệm Mới"} 
            themeId={currentThemeId} 
            initialData={editingItem}
            fields={[
                {name:'title', label:'Tiêu đề'}, 
                {name:'startDate', label:'Ngày bắt đầu', type:'date'}, 
                {name:'endDate', label:'Ngày kết thúc', type:'date'}, 
                {name:'images', label:'Album Ảnh', type: 'images'}, 
                {name:'description', label:'Nội dung', type:'textarea'}
            ]} 
            onSubmit={handleMemorySubmit} 
          />

          <DiaryModal 
            isOpen={modalType === 'diary'} 
            onClose={()=>{setModalType(null); setEditingItem(null);}} 
            initialData={editingItem}
            themeId={currentThemeId}
            onSubmit={handleDiarySubmit}
          />
          
          <SimpleInputModal isOpen={modalType === 'photo'} onClose={()=>setModalType(null)} title="Thêm Ảnh" themeId={currentThemeId} fields={[{name:'url', label:'Ảnh', type: 'image'}]} onSubmit={(d)=>addItem('photos', d)} />
          <SimpleInputModal 
            isOpen={modalType === 'album'} 
            onClose={()=>{setModalType(null); setEditingItem(null);}} 
            title={editingItem ? "Chỉnh Sửa Album" : "Tạo Album Mới"} 
            themeId={currentThemeId} 
            initialData={editingItem}
            fields={[
                {name:'title', label:'Tên Album'}, 
                {name:'description', label:'Mô tả', type:'textarea'}, 
                {name:'images', label:'Chọn Ảnh', type: 'images'}
            ]} 
            onSubmit={handleAlbumSubmit} 
          />
          <SimpleInputModal isOpen={modalType === 'pin'} onClose={()=>setModalType(null)} title="Ghim Địa Điểm" themeId={currentThemeId} fields={[{name:'title', label:'Tên địa điểm'}, {name:'description', label:'Mô tả', type:'textarea'}]} onSubmit={(d)=>addItem('pins', {...d, ...tempCoords})} />
          <SimpleInputModal isOpen={modalType === 'capsule'} onClose={()=>setModalType(null)} title="Gửi Tương Lai" themeId={currentThemeId} fields={[{name:'sender', label:'Người gửi'}, {name:'title', label:'Tiêu đề'}, {name:'unlockDate', label:'Ngày mở', type:'date'}, {name:'content', label:'Lời nhắn', type:'textarea'}]} onSubmit={(d)=>addItem('capsules', {...d, isOpened: false})} />
          <SimpleInputModal isOpen={modalType === 'coupon'} onClose={()=>setModalType(null)} title="Tạo Voucher" themeId={currentThemeId} fields={[{name:'title', label:'Tên Voucher (VD: Ăn lẩu)'}, {name:'description', label:'Điều kiện sử dụng', type:'textarea'}]} onSubmit={(d)=>addItem('coupons', {...d, isUsed: false})} />
          <SimpleInputModal isOpen={modalType === 'note'} onClose={()=>setModalType(null)} title="Lời Nhắn Mới" themeId={currentThemeId} fields={[{name:'content', label:'Nội dung', type:'textarea'}, {name:'color', label:'Màu sắc', type: 'select', options: [{value:'bg-yellow-200', label:'Vàng'}, {value:'bg-blue-200', label:'Xanh'}, {value:'bg-pink-200', label:'Hồng'}, {value:'bg-green-200', label:'Lục'}]}]} onSubmit={(d)=>addItem('notes', d)} />
          <SimpleInputModal isOpen={modalType === 'quiz'} onClose={()=>setModalType(null)} title="Tạo Câu Hỏi" themeId={currentThemeId} fields={[{name:'question', label:'Câu hỏi', type:'text'}, {name:'options', label:'Các đáp án (Chọn đáp án đúng)', type: 'quiz_options'}]} onSubmit={(d)=>addItem('quizzes', d)} />
          <SimpleInputModal isOpen={modalType === 'bucketList'} onClose={()=>setModalType(null)} title="Dự Định Mới" themeId={currentThemeId} fields={[{name:'content', label:'Điều muốn làm', type:'text'}]} onSubmit={(d)=>addItem('bucketList', {...d, isDone: false})} />
          
          <SettingsModal 
            isOpen={showSettings} 
            onClose={() => setShowSettings(false)} 
            config={appConfig} 
            onSave={saveSettings} 
            themeId={currentThemeId} 
          />

          {/* GLOBAL UX COMPONENTS */}
          <AnimatePresence>
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
          </AnimatePresence>
          <AnimatePresence>
            {confirmModal.isOpen && (
                <ConfirmModal 
                    isOpen={confirmModal.isOpen} 
                    title={confirmModal.title} 
                    message={confirmModal.message} 
                    onConfirm={confirmModal.onConfirm} 
                    onClose={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
                    theme={theme}
                />
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
