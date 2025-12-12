"use client";

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Lock, Unlock, Calendar, Plus, Trash2, LogOut, Key, Clock, MessageCircleHeart, Loader2, Music, Play, Pause, Sparkles, Infinity as InfinityIcon, Stars, Moon, BookHeart, PenLine, Smile, Frown, Meh, ChevronLeft, ChevronRight, Hourglass, Image as ImageIcon, MapPin, Ticket, Home, Volume2, VolumeX, X, ZoomIn, AlertCircle, Upload, Palette, Snowflake, Ghost, Zap, StickyNote, BarChart2, SkipForward, SkipBack, Gamepad2, HelpCircle, RefreshCw, CheckCircle, XCircle, CheckSquare, Sparkle, Settings, Save } from 'lucide-react';
import { signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { collection, addDoc, deleteDoc, doc, onSnapshot, query, serverTimestamp, updateDoc, setDoc, getDoc } from 'firebase/firestore';
import { db, auth } from '@/lib/firebase'; 

// --- GLOBAL CONFIG & THEME SETUP ---
const THEMES = {
  default: {
    id: 'default', name: 'Tình Yêu (Dịu)', bgGradient: 'from-rose-100 via-pink-100 to-rose-200', btnGradient: 'from-rose-500 to-pink-600', accentText: 'text-rose-600', softBg: 'bg-white/60', borderColor: 'border-rose-200', shadowColor: 'shadow-rose-300/50', textColor: 'text-gray-800', particles: ['❤️', '✨', '🌹', '🥰'] 
  },
  night: {
    id: 'night', name: 'Màn Đêm', bgGradient: 'from-slate-900 via-purple-900 to-slate-900', btnGradient: 'from-purple-500 to-indigo-500', accentText: 'text-purple-300', softBg: 'bg-slate-800/60', borderColor: 'border-slate-700', shadowColor: 'shadow-purple-900/50', textColor: 'text-slate-100', particles: ['✨', '🌙', '⭐', '🌌']
  },
  christmas: {
    id: 'christmas', name: 'Giáng Sinh', bgGradient: 'from-red-100 via-green-50 to-red-100', btnGradient: 'from-red-700 to-green-800', accentText: 'text-red-700', softBg: 'bg-white/70', borderColor: 'border-red-300', shadowColor: 'shadow-red-200', textColor: 'text-gray-800', particles: ['❄️', '🎄', '🎅', '🎁']
  },
  halloween: {
    id: 'halloween', name: 'Halloween', bgGradient: 'from-orange-100 via-purple-100 to-gray-200', btnGradient: 'from-orange-600 to-purple-800', accentText: 'text-orange-700', softBg: 'bg-white/70', borderColor: 'border-orange-300', shadowColor: 'shadow-orange-200', textColor: 'text-gray-900', particles: ['🎃', '👻', '🦇', '💀']
  },
  tet: {
    id: 'tet', name: 'Tết Nguyên Đán', bgGradient: 'from-red-50 via-yellow-100 to-red-100', btnGradient: 'from-red-600 to-yellow-600', accentText: 'text-red-700', softBg: 'bg-white/70', borderColor: 'border-yellow-300', shadowColor: 'shadow-red-200', textColor: 'text-red-900', particles: ['🧧', '🌸', '💰', '🎆']
  }
};

const getSeasonalThemeId = () => {
  const month = new Date().getMonth() + 1;
  if (month === 12) return 'christmas';
  if (month === 10) return 'halloween';
  if (month === 1 || month === 2) return 'tet';
  return 'default';
};

// --- STYLES & UTILS (Keep CSS and JS Helpers) ---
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

const GlobalStyles = () => (
  <style jsx global>{`
    @import url('https://fonts.googleapis.com/css2?family=Dancing+Script:wght@400;700&family=Outfit:wght@300;400;500;700&family=Playfair+Display:ital,wght@0,400;0,600;0,800;1,400&family=Share+Tech+Mono&display=swap');
    
    .font-script { font-family: 'Dancing Script', cursive; }
    .font-serif-display { font-family: 'Playfair Display', serif; }
    .font-body { font-family: 'Outfit', sans-serif; }
    .font-mono-tech { font-family: 'Share Tech Mono', monospace; }
    
    .glass-panel {
      background: rgba(255, 255, 255, 0.4); 
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border: 1px solid rgba(255, 255, 255, 0.4);
    }
    .dark-glass {
      background: rgba(15, 23, 42, 0.6);
      border: 1px solid rgba(255, 255, 255, 0.1);
    }
    .diary-paper {
      background-image: linear-gradient(#e5e5e5 1px, transparent 1px);
      background-size: 100% 1.5rem;
      background-color: #fffbf0;
      line-height: 1.5rem;
    }
    .masonry-grid { column-count: 2; column-gap: 0.5rem; }
    @media (min-width: 768px) { .masonry-grid { column-count: 3; column-gap: 1rem; } }
    .masonry-item { break-inside: avoid; margin-bottom: 1rem; }
    .coupon-card {
      background: radial-gradient(circle at left, transparent 10px, #fff 11px) left,
                  radial-gradient(circle at right, transparent 10px, #fff 11px) right;
      background-size: 51% 100%;
      background-repeat: no-repeat;
      filter: drop-shadow(0 4px 6px rgba(0,0,0,0.1));
    }
    .note-shadow { box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.05), 5px 5px 15px rgba(0,0,0,0.1); }
    
    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    .animate-spin-fast { animation: spin 0.5s linear infinite; }
    @keyframes blink { 50% { opacity: 0; } }
    .animate-blink { animation: blink 1s step-end infinite; }
    
    /* LEAFLET CSS - IMPORTANT FOR MAP DISPLAY */
    @import url('https://unpkg.com/leaflet@1.7.1/dist/leaflet.css');
  `}</style>
);


// --- START: BASE COMPONENTS ---

const FloatingParticles = ({ theme }) => {
  const particles = Array.from({ length: 15 });
  const particleSymbols = THEMES[theme]?.particles || THEMES.default.particles;
  
  // FIX: Use a stable list of particles for SSR, then generate random initial positions on mount
  const isMounted = useRef(false);
  useEffect(() => { isMounted.current = true; }, []);

  if (!isMounted.current) {
      // Minimal SSR render to avoid mismatch
      return <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" suppressHydrationWarning></div>;
  }
  
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {particles.map((_, i) => (
        <motion.div
          key={i}
          initial={{ y: "110vh", x: Math.random() * 100 + "vw", opacity: 0 }}
          animate={{ y: "-10vh", opacity: [0, 0.8, 0], scale: [0, Math.random() * 1 + 0.5, 0], rotate: [0, 360] }}
          transition={{ duration: Math.random() * 15 + 10, repeat: Infinity, delay: Math.random() * 5, ease: "easeInOut" }}
          className="absolute text-2xl"
          suppressHydrationWarning
        >
          {particleSymbols[i % particleSymbols.length]}
        </motion.div>
      ))}
    </div>
  );
};

const TypewriterText = ({ text, className }) => {
    const [displayText, setDisplayText] = useState('');
    const [index, setIndex] = useState(0);
    const isMounted = useRef(false);

    useEffect(() => {
        isMounted.current = true;
    }, []);

    useEffect(() => {
        if (!isMounted.current) return;
        
        if (index < text.length) {
            const timeout = setTimeout(() => {
                setDisplayText(prev => prev + text[index]);
                setIndex(prev => prev + 1);
            }, 100);
            return () => clearTimeout(timeout);
        }
    }, [index, text]);

    // FIX: Render static text initially, then switch to animation on client
    // We render the full text statically, and the Typewriter effect happens on mount.
    return <span className={className} suppressHydrationWarning>{isMounted.current ? displayText : text}<span className="animate-blink">|</span></span>;
};

const RealMusicPlayer = ({ themeId, customMusicUrl }) => {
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
      if (isPlaying && audioRef.current) {
          audioRef.current.play().catch(e => console.log("Play interrupted"));
      }
  }, [currentTrack, isPlaying]);

  const togglePlay = () => { if (audioRef.current) { if (isPlaying) audioRef.current.pause(); else audioRef.current.play(); setIsPlaying(!isPlaying); } };
  const toggleMute = () => { if(audioRef.current) { audioRef.current.muted = !isMuted; setIsMuted(!isMuted); } };
  const nextTrack = () => setCurrentTrack((prev) => (prev + 1) % tracks.length);

  return (
    <div className="fixed top-4 right-4 md:top-6 md:right-6 z-50 flex items-center gap-2">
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
};

const DayCounter = ({ themeId, startDateStr }) => {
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
      <div className={`relative text-6xl md:text-9xl font-bold text-transparent bg-clip-text bg-gradient-to-b ${theme.id === 'night' ? 'from-purple-200 to-slate-400' : 'from-gray-800 to-gray-400'} drop-shadow-sm font-serif-display leading-none`} suppressHydrationWarning>{time.days}</div>
      <div className={`relative -mt-2 ${theme.softBg} backdrop-blur px-4 md:px-6 py-1 md:py-2 rounded-full border ${theme.borderColor} shadow-sm ${theme.textColor} font-medium tracking-[0.3em] uppercase text-[10px] md:text-sm flex items-center gap-3 font-body`}>
        <Heart size={12} className={`${theme.accentText} fill-current animate-pulse`}/> Days of Love <Heart size={12} className={`${theme.accentText} fill-current animate-pulse`}/>
      </div>
      <div className={`mt-4 flex gap-3 md:gap-4 ${theme.id === 'night' ? 'text-slate-400' : 'text-gray-400'} font-body text-xs md:text-sm font-light tracking-wider`} suppressHydrationWarning>
         <div className="flex flex-col items-center"><span className={`text-lg md:text-xl font-bold ${theme.textColor}`}>{String(time.hours).padStart(2, '0')}</span><span className="text-[8px] md:text-[10px] uppercase">Giờ</span></div>
         <span className="text-xl">:</span>
         <div className="flex flex-col items-center"><span className={`text-lg md:text-xl font-bold ${theme.textColor}`}>{String(time.minutes).padStart(2, '0')}</span><span className="text-[8px] md:text-[10px] uppercase">Phút</span></div>
         <span className="text-xl">:</span>
         <div className="flex flex-col items-center"><span className={`text-lg md:text-xl font-bold ${theme.textColor}`}>{String(time.seconds).padStart(2, '0')}</span><span className="text-[8px] md:text-[10px] uppercase">Giây</span></div>
      </div>
    </div>
  );
};

const LoginScreen = ({ onLogin, themeId, coupleName }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const theme = THEMES[themeId];

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      if (password === 'iloveyou') {
        onLogin();
      } else {
        setError('Mật khẩu chưa đúng. Gợi ý: iloveyou');
        setIsLoading(false);
      }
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

// --- START: MODALS & SETTINGS ---

const SimpleInputModal = ({ isOpen, onClose, title, fields, onSubmit, themeId }) => {
    const [data, setData] = useState({});
    const [isProcessing, setIsProcessing] = useState(false);
    const theme = THEMES[themeId || 'default'];

    const handleChange = (name, value) => {
        setData(prev => ({...prev, [name]: value}));
    };

    const handleFileSelect = async (e, fieldName) => {
        const file = e.target.files[0];
        if (file) {
            setIsProcessing(true);
            try {
                const base64 = await compressImage(file);
                handleChange(fieldName, base64);
            } catch (err) {
                alert("Lỗi khi xử lý ảnh: " + err.message);
            } finally {
                setIsProcessing(false);
            }
        }
    };

    if(!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-white p-6 rounded-3xl w-full max-w-md shadow-2xl relative max-h-[90vh] overflow-y-auto">
                <h3 className="text-xl font-bold mb-4 font-serif-display text-gray-800">{title}</h3>
                <div className="space-y-4">
                    {fields.map(f => (
                        <div key={f.name}>
                            <label className="text-xs font-bold text-gray-400 uppercase block mb-1">{f.label}</label>
                            
                            {f.type === 'textarea' ? (
                                <textarea className={`w-full bg-gray-50 p-3 rounded-xl outline-none border focus:${theme.borderColor} text-gray-800`} rows={3} placeholder={f.placeholder} value={data[f.name] || ''} onChange={e=>handleChange(f.name, e.target.value)} />
                            ) : f.type === 'select' ? (
                                <div className="flex gap-2">
                                    {f.options.map(opt => (
                                        <button 
                                            key={opt.value} 
                                            onClick={()=>handleChange(f.name, opt.value)}
                                            className={`flex-1 py-2 rounded-xl text-xs font-bold border ${data[f.name]===opt.value ? `bg-gray-800 text-white` : `bg-gray-50 text-gray-500`}`}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            ) : f.type === 'image' ? (
                                <div className="space-y-2">
                                    {data[f.name] && (<div className="relative rounded-xl overflow-hidden h-40 border border-gray-200"><img src={data[f.name]} className="w-full h-full object-cover" /><button onClick={() => handleChange(f.name, '')} className="absolute top-2 right-2 bg-black/50 text-white p-1 rounded-full hover:bg-black/70"><X size={12} /></button></div>)}
                                    <div className="flex gap-2">
                                        <label className={`flex-1 ${theme.softBg} hover:bg-opacity-80 ${theme.accentText} cursor-pointer py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 border ${theme.borderColor} transition-colors`}>
                                            {isProcessing ? <Loader2 size={16} className="animate-spin"/> : <Upload size={16}/>} {data[f.name] ? 'Chọn ảnh khác' : 'Tải ảnh lên'}
                                            <input type="file" className="hidden" accept="image/*" onChange={(e)=>handleFileSelect(e, f.name)} disabled={isProcessing} />
                                        </label>
                                    </div>
                                    <input type="text" className={`w-full bg-gray-50 p-3 rounded-xl outline-none border focus:${theme.borderColor} text-sm text-gray-800`} placeholder="Hoặc dán link ảnh..." value={data[f.name] || ''} onChange={e=>handleChange(f.name, e.target.value)} />
                                </div>
                            ) : f.type === 'quiz_options' ? (
                                <div className="space-y-2">
                                    {['A', 'B', 'C', 'D'].map((opt, i) => (
                                        <div key={i} className="flex gap-2 items-center">
                                            <span className="font-bold text-gray-400 w-4">{opt}</span>
                                            <input 
                                                className={`flex-1 bg-gray-50 p-2 rounded-lg text-sm border focus:${theme.borderColor} outline-none text-gray-800`}
                                                placeholder={`Đáp án ${opt}`}
                                                onChange={e => {
                                                    const currentOpts = data[f.name] || [];
                                                    currentOpts[i] = e.target.value;
                                                    handleChange(f.name, currentOpts);
                                                }}
                                            />
                                            <button 
                                                onClick={() => handleChange('correctAnswer', i)} 
                                                className={`p-2 rounded-full ${data['correctAnswer'] === i ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-400'}`}
                                            >
                                                <CheckCircle size={16} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <input type={f.type || 'text'} className={`w-full bg-gray-50 p-3 rounded-xl outline-none border focus:${theme.borderColor} text-gray-800`} placeholder={f.placeholder} value={data[f.name] || ''} onChange={e=>handleChange(f.name, e.target.value)} />
                            )}
                            {f.hint && <p className="text-[10px] text-gray-400 mt-1 italic">{f.hint}</p>}
                        </div>
                    ))}
                </div>
                <div className="flex gap-2 mt-6">
                    <button onClick={onClose} className="flex-1 py-2 text-gray-500 hover:bg-gray-100 rounded-xl font-medium">Hủy</button>
                    <button onClick={() => onSubmit(data)} disabled={isProcessing} className={`flex-1 bg-gradient-to-r ${theme.btnGradient} text-white py-2 rounded-xl font-bold shadow-lg transition-colors`}>
                        {isProcessing ? 'Đang xử lý...' : 'Lưu'}
                    </button>
                </div>
            </div>
        </div>
    )
}

const SettingsModal = ({ isOpen, onClose, config, onSave, themeId }) => {
    const [formData, setFormData] = useState(config || {
        coupleName: "Our Love Story",
        startDate: "2024-02-14",
        musicUrl: ""
    });
    const theme = THEMES[themeId || 'default'];

    useEffect(() => {
        if(config) setFormData(config);
    }, [config]);

    if(!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-white p-6 rounded-3xl w-full max-w-md shadow-2xl relative">
                <h3 className="text-xl font-bold mb-6 font-serif-display text-gray-800 flex items-center gap-2">
                    <Settings className="text-gray-500"/> Cài Đặt Hệ Thống
                </h3>
                
                <div className="space-y-4">
                    <div>
                        <label className="text-xs font-bold text-gray-400 uppercase block mb-1">Tên Ứng Dụng / Cặp Đôi</label>
                        <input 
                            className={`w-full bg-gray-50 p-3 rounded-xl outline-none border focus:${theme.borderColor} text-gray-800`}
                            value={formData.coupleName}
                            onChange={(e) => setFormData({...formData, coupleName: e.target.value})}
                            placeholder="VD: Tùng & Chi"
                        />
                    </div>
                    <div>
                        <label className="text-xs font-bold text-gray-400 uppercase block mb-1">Ngày Bắt Đầu Yêu</label>
                        <input 
                            type="date"
                            className={`w-full bg-gray-50 p-3 rounded-xl outline-none border focus:${theme.borderColor} text-gray-800`}
                            value={formData.startDate}
                            onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="text-xs font-bold text-gray-400 uppercase block mb-1">Link Nhạc Nền (MP3 URL)</label>
                        <input 
                            className={`w-full bg-gray-50 p-3 rounded-xl outline-none border focus:${theme.borderColor} text-gray-800 text-sm`}
                            value={formData.musicUrl}
                            onChange={(e) => setFormData({...formData, musicUrl: e.target.value})}
                            placeholder="https://..."
                        />
                        <p className="text-[10px] text-gray-400 mt-1 italic">Để trống sẽ dùng nhạc mặc định.</p>
                    </div>
                </div>

                <div className="flex gap-2 mt-8">
                    <button onClick={onClose} className="flex-1 py-3 text-gray-500 hover:bg-gray-100 rounded-xl font-medium">Hủy</button>
                    <button onClick={() => onSave(formData)} className={`flex-1 bg-gradient-to-r ${theme.btnGradient} text-white py-3 rounded-xl font-bold shadow-lg flex items-center justify-center gap-2`}>
                        <Save size={18} /> Lưu Thay Đổi
                    </button>
                </div>
            </div>
        </div>
    )
}

// --- FEATURE COMPONENTS ---

const OnThisDayWidget = ({ memories, diaries, theme }) => {
    const today = new Date();
    const matches = [...memories, ...diaries].filter(item => {
        const d = new Date(item.date);
        return d.getDate() === today.getDate() && d.getMonth() === today.getMonth() && d.getFullYear() !== today.getFullYear();
    });

    if (matches.length === 0) return null;

    const randomMatch = matches[Math.floor(Math.random() * matches.length)];
    const isMemory = randomMatch.title !== undefined; 

    return (
        <motion.div initial={{y: -20, opacity: 0}} animate={{y: 0, opacity: 1}} className={`mb-10 p-5 md:p-6 rounded-2xl bg-gradient-to-r ${theme.btnGradient} text-white shadow-xl relative overflow-hidden`}>
            <div className="absolute top-0 right-0 p-4 opacity-20"><Sparkles size={64}/></div>
            <div className="relative z-10">
                <div className="flex items-center gap-2 mb-2 text-white/80 text-xs font-bold uppercase tracking-wider">
                    <Calendar size={14}/> Ngày Này Năm Xưa
                </div>
                <h3 className="text-xl md:text-2xl font-serif-display font-bold mb-1">{isMemory ? randomMatch.title : 'Nhật Ký Cũ'}</h3>
                <p className="text-white/90 font-light text-sm line-clamp-2 italic">"{isMemory ? randomMatch.description : randomMatch.content}"</p>
                <div className="mt-3 text-xs font-bold bg-white/20 inline-block px-2 py-1 rounded">
                    {new Date(randomMatch.date).getFullYear()}
                </div>
            </div>
        </motion.div>
    );
}

const BucketListSection = ({ items, isAdmin, onAdd, onDelete, onToggle, theme }) => {
    const [newItem, setNewItem] = useState("");
    const handleAdd = () => { if(newItem.trim()) { onAdd({ content: newItem, isDone: false }); setNewItem(""); } };

    return (
        <div className={`mb-12 p-5 md:p-6 rounded-3xl ${theme.id==='night' ? 'bg-slate-800/50 border-slate-700' : 'bg-white/50 border-white'} border backdrop-blur-sm`}>
            <div className="flex items-center gap-3 mb-4">
                <CheckSquare className={theme.accentText} size={24}/>
                <h2 className={`text-xl md:text-2xl font-serif-display font-bold ${theme.textColor}`}>Cùng Nhau Thực Hiện</h2>
            </div>
            <div className="space-y-3 mb-4">
                {items.length === 0 && <p className="text-sm opacity-50 italic">Chưa có dự định nào...</p>}
                {items.map(item => (
                    <div key={item.id} className="flex items-center gap-3 group">
                        <button onClick={() => onToggle(item.id, !item.isDone)} className={`p-1 rounded transition-colors ${item.isDone ? 'text-green-500' : 'text-gray-300 hover:text-green-400'}`}>{item.isDone ? <CheckCircle size={20}/> : <div className="w-5 h-5 rounded-full border-2 border-current"/>}</button>
                        <span className={`flex-1 font-body text-sm md:text-base ${item.isDone ? 'line-through opacity-50' : ''} ${theme.textColor}`}>{item.content}</span>
                        {isAdmin && <button onClick={() => onDelete(item.id)} className="md:opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-opacity"><X size={16}/></button>}
                    </div>
                ))}
            </div>
            {isAdmin && (
                <div className="flex gap-2">
                    <input value={newItem} onChange={(e) => setNewItem(e.target.value)} placeholder="Thêm điều muốn làm..." className={`flex-1 bg-transparent border-b ${theme.borderColor} py-2 outline-none text-sm ${theme.textColor}`} onKeyDown={(e) => e.key === 'Enter' && handleAdd()} />
                    <button onClick={handleAdd} className={`text-xs font-bold uppercase ${theme.accentText}`}>Thêm</button>
                </div>
            )}
        </div>
    )
}

const StickyNotesSection = ({ notes, isAdmin, onDelete, onAdd, themeId, coupleName }) => {
    const theme = THEMES[themeId];
    return (
        <div className="mb-20">
            <div className="flex justify-between items-end mb-6">
                <div>
                    <div className={`text-lg md:text-xl font-bold font-body opacity-80 ${theme.textColor} mb-1 flex items-center gap-2`}>
                        <TypewriterText text={`${getGreeting()}, ${coupleName?.split('&')[0] || "Tình yêu"} ❤️`} className="" />
                    </div>
                    <h2 className={`text-2xl md:text-3xl font-serif-display font-bold ${theme.textColor}`}>Lời Nhắn Nhỏ</h2>
                </div>
                {isAdmin && <button onClick={onAdd} className={`bg-gradient-to-r ${theme.btnGradient} text-white p-2 rounded-full shadow-lg`}><Plus size={16}/></button>}
            </div>
            
            {notes.length === 0 ? (
                <div className={`p-6 rounded-2xl border border-dashed ${theme.id === 'night' ? 'border-slate-700 bg-slate-800/30' : 'border-gray-300 bg-white/30'} text-center`}>
                    <p className="text-sm opacity-50">Chưa có lời nhắn nào. Thêm một cái nhé?</p>
                </div>
            ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {notes.map((note) => (
                        <motion.div 
                            key={note.id} 
                            whileHover={{ scale: 1.05, rotate: 2 }} 
                            className={`p-4 rounded-xl note-shadow relative min-h-[140px] flex flex-col justify-between ${note.color || 'bg-yellow-200'}`}
                        >
                            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-8 h-8 bg-white/30 rounded-full blur-sm"></div>
                            <p className="font-script text-lg md:text-xl text-gray-800 leading-tight">{note.content}</p>
                            <div className="flex justify-between items-end mt-2">
                                <span className="text-[10px] text-gray-600 opacity-70">{new Date(note.createdAt?.toDate()).toLocaleDateString('vi-VN', {day:'2-digit', month:'2-digit'})}</span>
                                {isAdmin && <button onClick={() => onDelete(note.id)} className="text-gray-500 hover:text-red-500"><X size={14}/></button>}
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
};

const TimelineSection = ({ memories, isAdmin, onDelete, onAdd, themeId }) => {
    const theme = THEMES[themeId];
    return (
    <div className="pb-20">
        <div className="flex justify-between items-end mb-10">
            <div>
                 <h2 className={`text-3xl md:text-4xl font-serif-display font-bold ${theme.textColor}`}>Dòng Thời Gian</h2>
                 <p className={`${theme.id === 'night' ? 'text-slate-400' : 'text-gray-400'} text-sm mt-1`}>Hành trình chúng ta đã đi qua</p>
            </div>
            {isAdmin && <button onClick={onAdd} className={`bg-gradient-to-r ${theme.btnGradient} text-white px-4 py-2 rounded-full font-bold text-sm shadow-lg flex gap-2`}><Plus size={16}/> Thêm</button>}
        </div>
        {memories.length === 0 ? <div className={`text-center py-10 ${theme.id === 'night' ? 'text-slate-500' : 'text-gray-400'}`}>Chưa có kỷ niệm nào</div> : 
        memories.map((mem, index) => (
            <motion.div initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} key={mem.id} className={`flex flex-col md:flex-row gap-6 mb-16 items-center ${index % 2 === 0 ? 'md:flex-row-reverse' : ''}`}>
                <div className="w-full md:w-1/2 relative group">
                    <div className={`overflow-hidden rounded-[2rem] shadow-xl border-4 ${theme.id === 'night' ? 'border-slate-700 bg-slate-800' : 'border-white bg-white'} rotate-1 group-hover:rotate-0 transition-all duration-500`}>
                        <img src={mem.image || "https://placehold.co/600x400/pink/white?text=Memory"} className="w-full h-64 object-cover transition-transform duration-700 group-hover:scale-110" referrerPolicy="no-referrer" onError={(e) => {e.target.onerror = null; e.target.src = "https://placehold.co/600x400/pink/white?text=No+Image"}} />
                        <div className="absolute bottom-4 left-4 text-white text-shadow-sm font-serif-display text-3xl font-bold">{new Date(mem.date).getDate()}/{new Date(mem.date).getMonth()+1}</div>
                    </div>
                </div>
                <div className={`w-full md:w-1/2 ${index % 2 === 0 ? 'md:text-right' : 'md:text-left'}`}>
                    <h3 className={`text-xl md:text-2xl font-bold ${theme.textColor} mb-2 font-serif-display`}>{mem.title}</h3>
                    <p className={`${theme.id === 'night' ? 'text-slate-300 bg-slate-800/50 border-slate-700' : 'text-gray-600 bg-white/50 border-white'} font-light leading-relaxed p-4 rounded-2xl border text-sm md:text-base`}>{mem.description}</p>
                    {isAdmin && <button onClick={() => onDelete(mem.id)} className={`mt-2 ${theme.accentText} text-xs hover:underline flex items-center gap-1 justify-end w-full`}><Trash2 size={12}/> Xóa</button>}
                </div>
            </motion.div>
        ))}
    </div>
)};

const MoodStats = ({ diaries, theme }) => {
    const moods = { happy: 0, sad: 0, love: 0, neutral: 0 };
    diaries.forEach(d => { if(moods[d.mood] !== undefined) moods[d.mood]++ });
    const total = diaries.length || 1; 

    return (
        <div className={`mb-8 p-6 rounded-3xl ${theme.id === 'night' ? 'bg-slate-800/50 border-slate-700' : 'bg-white/50 border-white'} border shadow-sm backdrop-blur-md`}>
            <h3 className={`text-lg font-bold mb-4 font-serif-display flex items-center gap-2 ${theme.textColor}`}><BarChart2 size={18}/> Thống Kê Cảm Xúc</h3>
            <div className="flex gap-2 h-4 rounded-full overflow-hidden mb-2">
                {moods.happy > 0 && <div style={{width: `${(moods.happy/total)*100}%`}} className="bg-green-400 h-full"></div>}
                {moods.love > 0 && <div style={{width: `${(moods.love/total)*100}%`}} className="bg-pink-500 h-full"></div>}
                {moods.neutral > 0 && <div style={{width: `${(moods.neutral/total)*100}%`}} className="bg-gray-400 h-full"></div>}
                {moods.sad > 0 && <div style={{width: `${(moods.sad/total)*100}%`}} className="bg-blue-400 h-full"></div>}
            </div>
            <div className="flex justify-between text-xs opacity-70">
                <span className="flex items-center gap-1"><Smile size={10} className="text-green-500"/> {moods.happy}</span>
                <span className="flex items-center gap-1"><Heart size={10} className="text-pink-500"/> {moods.love}</span>
                <span className="flex items-center gap-1"><Meh size={10} className="text-gray-500"/> {moods.neutral}</span>
                <span className="flex items-center gap-1"><Frown size={10} className="text-blue-500"/> {moods.sad}</span>
            </div>
        </div>
    )
}

const DiarySection = ({ diaries, selectedDate, onSelectDate, isAdmin, onDelete, onAdd, themeId }) => {
    const theme = THEMES[themeId];
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
    const firstDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay();
    
    const currentMonthDiaries = diaries.filter(d => {
        const date = new Date(d.date);
        return date.getMonth() === currentMonth.getMonth() && date.getFullYear() === currentMonth.getFullYear();
    });

    const getDiary = (day) => diaries.find(d => d.date === `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`);
    const selectedDiary = diaries.find(d => d.date === selectedDate);
    const moodIcons = { 'happy': <Smile className="text-green-500"/>, 'sad': <Frown className="text-blue-500"/>, 'neutral': <Meh className="text-gray-400"/>, 'love': <Heart className={`${theme.accentText} fill-current`}/> };

    return (
        <div className="flex flex-col md:flex-row gap-8 pb-20">
            <div className="w-full md:w-1/3 space-y-6">
                 <div className={`${theme.id === 'night' ? 'bg-slate-800/60 border-slate-700' : 'bg-white/60 border-white'} p-6 rounded-3xl shadow-sm border backdrop-blur-md`}>
                    <div className={`flex justify-between items-center mb-6 ${theme.textColor}`}>
                        <button onClick={()=>setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth()-1)))}><ChevronLeft/></button>
                        <span className="font-serif-display font-bold text-lg">Tháng {currentMonth.getMonth()+1}, {currentMonth.getFullYear()}</span>
                        <button onClick={()=>setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth()+1)))}><ChevronRight/></button>
                    </div>
                    <div className="grid grid-cols-7 gap-2 text-center">
                        {['CN','T2','T3','T4','T5','T6','T7'].map(d=><div key={d} className={`text-xs ${theme.id === 'night' ? 'text-slate-500' : 'text-gray-400'}`}>{d}</div>)}
                        {Array.from({length: firstDay}).map((_,i)=><div key={`pad-${i}`}/>)}
                        {Array.from({length: daysInMonth}, (_,i)=>i+1).map(day => {
                             const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth()+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
                             const hasEntry = getDiary(day);
                             return (
                                 <button key={day} onClick={() => onSelectDate(dateStr)} className={`h-8 w-8 md:h-10 md:w-10 rounded-xl flex items-center justify-center relative text-sm font-medium transition-all ${selectedDate===dateStr ? `bg-gradient-to-r ${theme.btnGradient} text-white shadow-lg` : `${theme.id === 'night' ? 'text-slate-300 hover:bg-slate-700' : 'hover:bg-white/80 text-gray-700'}`}`}>
                                     {day}
                                     {hasEntry && !selectedDate.includes(String(day)) && <div className="absolute -bottom-1"><Heart size={6} className={`${theme.accentText} fill-current`}/></div>}
                                 </button>
                             )
                        })}
                    </div>
                    <button onClick={onAdd} className="w-full mt-6 bg-yellow-400 text-white py-3 rounded-xl font-bold flex justify-center gap-2 shadow-lg"><PenLine size={18}/> Viết Nhật Ký</button>
                 </div>
                 
                 <MoodStats diaries={currentMonthDiaries} theme={theme} />
            </div>
            <div className="w-full md:w-2/3">
                 {selectedDiary ? (
                     <motion.div initial={{opacity:0, x:20}} animate={{opacity:1, x:0}} key={selectedDiary.id} className="bg-[#fffbf0] p-6 md:p-8 rounded-[2rem] border border-yellow-100 shadow-md min-h-[400px] relative diary-paper">
                         <div className="flex justify-between border-b border-yellow-200 pb-4 mb-4">
                             <div>
                                 <span className="text-xs text-gray-400 uppercase tracking-widest block">Ngày {selectedDiary.date}</span>
                                 <div className="flex items-center gap-2 mt-1">
                                     <span className="font-serif-display text-xl md:text-2xl font-bold text-gray-800">Nhật Ký</span>
                                     {moodIcons[selectedDiary.mood]}
                                 </div>
                             </div>
                             {isAdmin && <button onClick={()=>onDelete(selectedDiary.id)} className="text-gray-300 hover:text-red-400"><Trash2/></button>}
                         </div>
                         <p className="font-script text-xl md:text-2xl leading-loose text-gray-700">{selectedDiary.content}</p>
                     </motion.div>
                 ) : (
                     <div className={`h-full flex flex-col items-center justify-center text-center p-10 ${theme.id === 'night' ? 'bg-slate-800/30 border-slate-700' : 'bg-white/40 border-gray-300'} border border-dashed rounded-[2rem]`}>
                         <BookHeart size={48} className={`${theme.id === 'night' ? 'text-slate-600' : 'text-gray-300'} mb-4`}/>
                         <p className={`${theme.id === 'night' ? 'text-slate-500' : 'text-gray-500'}`}>Chưa có nhật ký cho ngày {selectedDate}</p>
                     </div>
                 )}
            </div>
        </div>
    )
}

const GallerySection = ({ photos, isAdmin, onDelete, onAdd, themeId }) => {
    const [selectedPhoto, setSelectedPhoto] = useState(null);
    const theme = THEMES[themeId];

    return (
        <div className="pb-20">
             <div className="flex justify-between items-end mb-8">
                <div>
                    <h2 className={`text-3xl md:text-4xl font-serif-display font-bold ${theme.textColor}`}>Thư Viện Ảnh</h2>
                    <p className={`${theme.id === 'night' ? 'text-slate-400' : 'text-gray-400'} text-sm mt-1`}>Khoảnh khắc được lưu giữ</p>
                </div>
                {isAdmin && <button onClick={onAdd} className={`bg-gradient-to-r ${theme.btnGradient} text-white px-4 py-2 rounded-full font-bold text-sm shadow-lg flex gap-2`}><Plus size={16}/> Thêm Ảnh</button>}
            </div>
            <div className="masonry-grid">
                {photos.map((photo) => (
                    <motion.div whileHover={{ y: -5 }} onClick={() => setSelectedPhoto(photo)} key={photo.id} className={`masonry-item relative group cursor-pointer rounded-2xl overflow-hidden shadow-md ${theme.id === 'night' ? 'bg-slate-800' : 'bg-white'}`}>
                        <img src={photo.url} alt="Gallery" className="w-full h-auto object-cover" loading="lazy" referrerPolicy="no-referrer" onError={(e) => {e.target.onerror = null; e.target.src = "https://placehold.co/400x600/pink/white?text=Lỗi+Ảnh"}} />
                        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white gap-2">
                             <ZoomIn size={24} />
                             {isAdmin && <button onClick={(e) => { e.stopPropagation(); onDelete(photo.id); }} className="bg-red-500 p-2 rounded-full hover:bg-red-600"><Trash2 size={16}/></button>}
                        </div>
                    </motion.div>
                ))}
            </div>
            <AnimatePresence>
                {selectedPhoto && (
                    <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4" onClick={() => setSelectedPhoto(null)}>
                        <button className="absolute top-4 right-4 text-white"><X size={32}/></button>
                        <img src={selectedPhoto.url} className="max-w-full max-h-[90vh] rounded-lg shadow-2xl" referrerPolicy="no-referrer" />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

const MapSection = ({ pins, isAdmin, onDelete, onAdd, themeId }) => {
    const theme = THEMES[themeId];

    const handleNewPinAdd = ({ lat, lng }) => {
        onAdd({ lat, lng });
    };
    
    const newPins = pins.filter(p => p.lat && p.lng);

    return (
        <div className="pb-20">
             <div className="mb-8">
                <h2 className={`text-3xl md:text-4xl font-serif-display font-bold ${theme.textColor}`}>Bản Đồ Tình Yêu</h2>
                <p className={`${theme.id === 'night' ? 'text-slate-400' : 'text-gray-400'} text-sm mt-1`}>Những nơi chúng ta đã đi qua</p>
                <div className={`mt-2 text-xs font-bold flex items-center gap-2 ${isAdmin ? 'text-green-500' : 'text-gray-400'}`}>
                    <MapPin size={12} />
                    {isAdmin ? "Đang ở chế độ chỉnh sửa: Click vào bản đồ để ghim!" : "Bật Admin để thêm địa điểm mới"}
                </div>
            </div>
            
            {pins.some(p => p.x && !p.lat) && (
                <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm flex items-center gap-2">
                    <AlertCircle size={18}/> Vui lòng xóa các ghim cũ (dạng %) và ghim lại trên bản đồ mới.
                </div>
            )}

            <LeafletMapComponent 
                pins={newPins}
                isAdmin={isAdmin}
                onDelete={(id) => onDelete(id)}
                onAdd={handleNewPinAdd}
                themeId={themeId}
                theme={theme}
            />
        </div>
    )
}

const LoveBoxSection = ({ capsules, coupons, isAdmin, onDeleteCapsule, onAddCapsule, onAddCoupon, onDeleteCoupon, onUseCoupon, themeId }) => {
    const theme = THEMES[themeId];
    return (
        <div className="pb-20 space-y-16">
            <div>
                 <div className="flex justify-between items-end mb-8">
                    <div>
                        <h2 className={`text-3xl md:text-4xl font-serif-display font-bold ${theme.textColor}`}>Love Coupons</h2>
                        <p className={`${theme.id === 'night' ? 'text-slate-400' : 'text-gray-400'} text-sm mt-1`}>Vé ưu đãi đặc biệt</p>
                    </div>
                    {isAdmin && <button onClick={onAddCoupon} className={`bg-gradient-to-r ${theme.btnGradient} text-white px-4 py-2 rounded-full font-bold text-sm shadow-lg flex gap-2`}><Plus size={16}/> Tạo Vé</button>}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {coupons.map(coupon => (
                        <div key={coupon.id} className={`coupon-card p-6 rounded-lg relative flex flex-col items-center text-center transition-all ${coupon.isUsed ? 'grayscale opacity-50 bg-gray-100 text-gray-600' : 'bg-gradient-to-br from-purple-500 to-indigo-500 text-white'}`}>
                            <Ticket size={32} className="mb-2 opacity-80"/>
                            <h3 className="font-bold text-xl mb-1">{coupon.title}</h3>
                            <p className="text-sm opacity-90 mb-4">{coupon.description}</p>
                            {!coupon.isUsed ? (
                                <button onClick={() => onUseCoupon(coupon.id)} className="bg-white text-purple-600 px-4 py-1.5 rounded-full text-xs font-bold shadow hover:bg-gray-100">Sử dụng ngay</button>
                            ) : (
                                <span className="text-xs font-bold border border-gray-400 px-3 py-1 rounded-full">Đã sử dụng</span>
                            )}
                            {isAdmin && <button onClick={() => onDeleteCoupon(coupon.id)} className="absolute top-2 right-2 p-1 hover:text-red-300"><Trash2 size={14}/></button>}
                        </div>
                    ))}
                </div>
            </div>
             <div>
                 <div className="flex justify-between items-end mb-8">
                    <div>
                        <h2 className={`text-3xl md:text-4xl font-serif-display font-bold ${theme.textColor}`}>Time Capsule</h2>
                        <p className={`${theme.id === 'night' ? 'text-slate-400' : 'text-gray-400'} text-sm mt-1`}>Gửi lời nhắn cho tương lai</p>
                    </div>
                    {isAdmin && <button onClick={onAddCapsule} className={`bg-gradient-to-r ${theme.btnGradient} text-white px-4 py-2 rounded-full font-bold text-sm shadow-lg flex gap-2`}><Plus size={16}/> Gửi Thư</button>}
                </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     {capsules.map(cap => {
                         const unlock = new Date(cap.unlockDate);
                         const isLocked = unlock > new Date();
                         return (
                            <div key={cap.id} className={`p-6 rounded-[2rem] border relative overflow-hidden ${isLocked ? `bg-gray-50 border-gray-200 text-gray-500` : `bg-white ${theme.borderColor} shadow-sm`}`}>
                                <div className="flex justify-between mb-4">
                                     <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${isLocked ? 'bg-gray-200 text-gray-500' : `${theme.softBg} ${theme.accentText}`}`}>{isLocked ? 'Locked' : 'Open'}</div>
                                     {isAdmin && <button onClick={()=>onDeleteCapsule(cap.id)}><Trash2 size={16} className="text-gray-300 hover:text-red-400"/></button>}
                                </div>
                                <h4 className={`font-bold text-lg mb-1 ${isLocked ? 'text-gray-500' : 'text-gray-800'}`}>{cap.title}</h4>
                                <p className="text-xs text-gray-400 mb-4">Từ: {cap.sender}</p>
                                {isLocked ? (
                                    <div className="flex items-center gap-2 text-sm text-gray-500 bg-white/50 p-3 rounded-xl border"><Lock size={14}/> <span>Mở: {cap.unlockDate}</span></div>
                                ) : (
                                    <div className={`${theme.softBg} p-4 rounded-xl text-gray-700 italic text-sm`}>"{cap.content}"</div>
                                )}
                            </div>
                         )
                     })}
                 </div>
            </div>
        </div>
    )
}

const QuizGame = ({ quizzes, theme }) => {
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
        <div className={`max-w-xl mx-auto p-6 rounded-3xl ${theme.id === 'night' ? 'bg-slate-800/60 border-slate-700' : 'bg-white/60 border-white'} border backdrop-blur-md shadow-lg`}>
            {showScore ? (
                <div className="text-center py-8">
                    <h2 className={`text-3xl font-serif-display mb-4 ${theme.textColor}`}>Kết quả</h2>
                    <div className="text-6xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-yellow-400 to-orange-500">{score} / {quizzes.length}</div>
                    <p className={`mb-8 ${theme.id==='night'?'text-slate-300':'text-gray-600'}`}>{score === quizzes.length ? "Bạn là người hiểu người ấy nhất! ❤️" : "Cần tìm hiểu nhau nhiều hơn nhé! 😉"}</p>
                    <button onClick={resetQuiz} className={`px-6 py-3 rounded-xl bg-gradient-to-r ${theme.btnGradient} text-white font-bold shadow-lg flex items-center gap-2 mx-auto`}><RefreshCw size={18} /> Chơi Lại</button>
                </div>
            ) : (
                <>
                    <div className="flex justify-between items-center mb-6">
                        <span className={`text-sm font-bold opacity-60 ${theme.textColor}`}>Câu hỏi {currentQuestion + 1}/{quizzes.length}</span>
                        <span className={`text-sm font-bold ${theme.accentText}`}>Điểm: {score}</span>
                    </div>
                    <h3 className={`text-xl md:text-2xl font-bold mb-8 ${theme.textColor} font-serif-display leading-relaxed`}>{quizzes[currentQuestion].question}</h3>
                    <div className="space-y-3">
                        {quizzes[currentQuestion].options.map((option, index) => {
                            let btnClass = "";
                            if (selectedAnswer === index) btnClass = isCorrect ? "bg-green-500 text-white border-green-500" : "bg-red-500 text-white border-red-500";
                            else if (selectedAnswer !== null && index === parseInt(quizzes[currentQuestion].correctAnswer)) btnClass = "bg-green-500 text-white border-green-500";
                            else btnClass = theme.id === 'night' ? "bg-slate-700/50 text-slate-200 border-slate-600 hover:bg-slate-600" : "bg-white/80 text-gray-700 border-gray-200 hover:bg-white hover:border-rose-300";
                            return (
                                <button key={index} onClick={() => handleAnswerOptionClick(index)} disabled={selectedAnswer !== null} className={`w-full p-4 rounded-xl text-left border-2 transition-all duration-300 flex justify-between items-center ${btnClass}`}>
                                    <span>{option}</span>
                                    {selectedAnswer === index && (isCorrect ? <CheckCircle size={20} /> : <XCircle size={20} />)}
                                </button>
                            );
                        })}
                    </div>
                </>
            )}
        </div>
    );
};

const DecisionWheel = ({ theme }) => {
    const [options, setOptions] = useState("Phở, Lẩu, Nướng, Sushi, Pizza, Cơm nhà");
    const [result, setResult] = useState(null);
    const [isSpinning, setIsSpinning] = useState(false);

    const spin = () => {
        setIsSpinning(true);
        setResult(null);
        setTimeout(() => {
            const items = options.split(',').map(s => s.trim()).filter(s => s);
            const randomItem = items[Math.floor(Math.random() * items.length)];
            setResult(randomItem);
            setIsSpinning(false);
        }, 2000);
    };

    return (
        <div className={`p-6 rounded-3xl ${theme.id === 'night' ? 'bg-slate-800/60 border-slate-700' : 'bg-white/60 border-white'} border backdrop-blur-md shadow-lg text-center`}>
            <h3 className={`text-xl font-bold mb-4 font-serif-display ${theme.textColor}`}>Hôm Nay Ăn Gì?</h3>
            <textarea className={`w-full p-3 rounded-xl mb-4 text-sm ${theme.id==='night' ? 'bg-slate-900 text-white border-slate-700' : 'bg-white text-gray-700 border-gray-200'} border outline-none focus:ring-2 focus:ring-rose-300`} rows={2} value={options} onChange={(e) => setOptions(e.target.value)} placeholder="Nhập các món ăn, cách nhau bởi dấu phẩy..." />
            <div className="flex justify-center mb-6 relative h-32 items-center">
                 {isSpinning ? <Loader2 size={64} className={`animate-spin ${theme.accentText}`} /> : result ? <motion.div initial={{scale:0}} animate={{scale:1}} className={`text-3xl font-bold ${theme.accentText} font-script`}>{result} 🎉</motion.div> : <HelpCircle size={64} className="text-gray-300" />}
            </div>
            <button onClick={spin} disabled={isSpinning} className={`w-full py-3 rounded-xl bg-gradient-to-r ${theme.btnGradient} text-white font-bold shadow-lg transition-transform active:scale-95`}>{isSpinning ? "Đang chọn..." : "Quay Ngay!"}</button>
        </div>
    );
}

const GamesSection = ({ quizzes, isAdmin, onDeleteQuiz, onAddQuiz, themeId }) => {
    const theme = THEMES[themeId];
    return (
        <div className="pb-20 space-y-12">
            <div>
                <div className="flex justify-between items-end mb-8">
                    <div>
                        <h2 className={`text-3xl md:text-4xl font-serif-display font-bold ${theme.textColor}`}>Thấu Hiểu</h2>
                        <p className={`${theme.id === 'night' ? 'text-slate-400' : 'text-gray-400'} text-sm mt-1`}>Trắc nghiệm tình yêu</p>
                    </div>
                    {isAdmin && <button onClick={onAddQuiz} className={`bg-gradient-to-r ${theme.btnGradient} text-white px-4 py-2 rounded-full font-bold text-sm shadow-lg flex gap-2`}><Plus size={16}/> Tạo Câu Hỏi</button>}
                </div>
                <QuizGame quizzes={quizzes} theme={theme} />
                {isAdmin && quizzes.length > 0 && (
                    <div className="mt-8">
                        <h4 className={`text-sm font-bold mb-4 opacity-70 ${theme.textColor}`}>Danh sách câu hỏi (Admin):</h4>
                        <div className="space-y-2">
                            {quizzes.map((q, i) => (
                                <div key={q.id} className={`flex justify-between items-center p-3 rounded-lg ${theme.id==='night'?'bg-slate-800':'bg-white'} border border-gray-100 text-sm`}>
                                    <span className="truncate flex-1 text-gray-600">{i+1}. {q.question}</span>
                                    <button onClick={() => onDeleteQuiz(q.id)} className="text-red-400 hover:text-red-600 ml-4"><Trash2 size={14}/></button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
            <div>
                <div className="mb-8">
                    <h2 className={`text-3xl md:text-4xl font-serif-display font-bold ${theme.textColor}`}>Quyết Định</h2>
                    <p className={`${theme.id === 'night' ? 'text-slate-400' : 'text-gray-400'} text-sm mt-1`}>Để định mệnh sắp đặt</p>
                </div>
                <DecisionWheel theme={theme} />
            </div>
        </div>
    )
}


export default function App() {
  const [user, setUser] = useState(null);
  const [appUnlocked, setAppUnlocked] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [activeTab, setActiveTab] = useState('home');
  const [currentThemeId, setCurrentThemeId] = useState('default');
  const [showThemePicker, setShowThemePicker] = useState(false);
  
  // App Config State
  const [appConfig, setAppConfig] = useState({
      coupleName: "Our Love Story",
      startDate: "2024-02-14",
      musicUrl: ""
  });
  const [showSettings, setShowSettings] = useState(false);

  // FIX: Sử dụng state để lưu trữ Greeting và chỉ set sau khi component mount
  const [currentGreeting, setCurrentGreeting] = useState('');
  useEffect(() => {
      const seasonalTheme = getSeasonalThemeId();
      setCurrentThemeId(seasonalTheme);
      setCurrentGreeting(getGreeting()); // FIX: Set greeting on mount
  }, []);

  const [memories, setMemories] = useState([]);
  const [diaries, setDiaries] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [pins, setPins] = useState([]);
  const [capsules, setCapsules] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [notes, setNotes] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [bucketList, setBucketList] = useState([]);

  const [modalType, setModalType] = useState(null);
  const [tempCoords, setTempCoords] = useState(null);
  const [selectedDiaryDate, setSelectedDiaryDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    const initAuth = async () => {
        await signInAnonymously(auth);
    };
    initAuth();
    return onAuthStateChanged(auth, (u) => setUser(u));
  }, []);

  useEffect(() => {
    if (!user) return;
    // Dùng collection gốc để đơn giản hóa cho người dùng cá nhân
    const path = (col) => collection(db, col);
    
    // Config Listener
    const configRef = doc(db, 'config', 'main');
    const unsubConfig = onSnapshot(configRef, (doc) => {
        if(doc.exists()) {
            setAppConfig(doc.data());
        }
    });

    const unsubs = [
        unsubConfig,
        onSnapshot(query(path('memories')), s => setMemories(s.docs.map(d=>({...d.data(), id:d.id})).sort((a,b)=>new Date(a.date)-new Date(b.date)))),
        onSnapshot(query(path('diaries')), s => setDiaries(s.docs.map(d=>({...d.data(), id:d.id})).sort((a,b)=>new Date(b.date)-new Date(a.date)))),
        onSnapshot(query(path('photos')), s => setPhotos(s.docs.map(d=>({...d.data(), id:d.id})).sort((a,b)=>b.createdAt-a.createdAt))),
        onSnapshot(query(path('pins')), s => setPins(s.docs.map(d=>({...d.data(), id:d.id})))),
        onSnapshot(query(path('capsules')), s => setCapsules(s.docs.map(d=>({...d.data(), id:d.id})).sort((a,b)=>new Date(a.unlockDate)-new Date(b.unlockDate)))),
        onSnapshot(query(path('coupons')), s => setCoupons(s.docs.map(d=>({...d.data(), id:d.id})).sort((a,b)=>a.createdAt-b.createdAt))),
        onSnapshot(query(path('notes')), s => setNotes(s.docs.map(d=>({...d.data(), id:d.id})).sort((a,b)=>b.createdAt-a.createdAt))),
        onSnapshot(query(path('quizzes')), s => setQuizzes(s.docs.map(d=>({...d.data(), id:d.id})).sort((a,b)=>a.createdAt-b.createdAt))),
        onSnapshot(query(path('bucketList')), s => setBucketList(s.docs.map(d=>({...d.data(), id:d.id})).sort((a,b)=>a.createdAt-b.createdAt))),
    ];
    return () => unsubs.forEach(u => u());
  }, [user]);

  const addItem = async (col, data) => {
      if(!user) return;
      await addDoc(collection(db, col), {...data, createdAt: serverTimestamp()});
      setModalType(null);
  }
  const deleteItem = async (col, id) => {
      if(confirm('Bạn chắc chắn muốn xóa?')) await deleteDoc(doc(db, col, id));
  }
  const updateItem = async (col, id, data) => {
      await updateDoc(doc(db, col, id), data);
  }
  
  const saveSettings = async (newConfig) => {
      if(!user) return;
      try {
          const configRef = doc(db, 'config', 'main');
          await setDoc(configRef, newConfig, { merge: true });
          setShowSettings(false);
      } catch (e) {
          alert("Lỗi lưu cài đặt: " + e.message);
      }
  };

  const theme = THEMES[currentThemeId];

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

          <main className="max-w-5xl mx-auto px-6 pt-32 relative z-10">
            {activeTab === 'home' && (
                <>
                    <DayCounter themeId={currentThemeId} startDateStr={appConfig.startDate} />
                    <OnThisDayWidget memories={memories} diaries={diaries} theme={theme} />
                    <BucketListSection items={bucketList} isAdmin={isAdminMode} onAdd={(d)=>addItem('bucketList', d)} onDelete={(id)=>deleteItem('bucketList', id)} onToggle={(id, val)=>updateItem('bucketList', id, {isDone: val})} theme={theme} />
                    <StickyNotesSection notes={notes} isAdmin={isAdminMode} onDelete={(id)=>deleteItem('notes', id)} onAdd={()=>setModalType('note')} themeId={currentThemeId} coupleName={appConfig.coupleName} />
                    <TimelineSection memories={memories} isAdmin={isAdminMode} onDelete={(id)=>deleteItem('memories', id)} onAdd={()=>setModalType('memory')} themeId={currentThemeId} />
                </>
            )}
            {activeTab === 'diary' && (
                <DiarySection diaries={diaries} selectedDate={selectedDiaryDate} onSelectDate={setSelectedDiaryDate} isAdmin={isAdminMode} onDelete={(id)=>deleteItem('diaries', id)} onAdd={()=>setModalType('diary')} themeId={currentThemeId} />
            )}
            {activeTab === 'gallery' && (
                <GallerySection photos={photos} isAdmin={isAdminMode} onDelete={(id)=>deleteItem('photos', id)} onAdd={()=>setModalType('photo')} themeId={currentThemeId} />
            )}
            {activeTab === 'map' && (
                <MapSection pins={pins} isAdmin={isAdminMode} onDelete={(id)=>deleteItem('pins', id)} onAdd={(coords)=>{setTempCoords(coords); setModalType('pin')}} themeId={currentThemeId} />
            )}
            {activeTab === 'box' && (
                <LoveBoxSection capsules={capsules} coupons={coupons} isAdmin={isAdminMode} onDeleteCapsule={(id)=>deleteItem('capsules', id)} onAddCapsule={()=>setModalType('capsule')} onDeleteCoupon={(id)=>deleteItem('coupons', id)} onAddCoupon={()=>setModalType('coupon')} onUseCoupon={(id)=>updateItem('coupons', id, {isUsed: true})} themeId={currentThemeId} />
            )}
            {activeTab === 'games' && (
                <GamesSection quizzes={quizzes} isAdmin={isAdminMode} onDeleteQuiz={(id)=>deleteItem('quizzes', id)} onAddQuiz={()=>setModalType('quiz')} themeId={currentThemeId} />
            )}
          </main>

          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40">
               <div className={`glass-panel ${theme.id === 'night' ? 'dark-glass' : ''} px-2 py-2 rounded-full flex items-center gap-1 shadow-2xl`}>
                   {[
                       {id: 'home', icon: <Home size={20}/>}, 
                       {id: 'diary', icon: <BookHeart size={20}/>}, 
                       {id: 'gallery', icon: <ImageIcon size={20}/>}, 
                       {id: 'map', icon: <MapPin size={20}/>}, 
                       {id: 'box', icon: <Ticket size={20}/>},
                       {id: 'games', icon: <Gamepad2 size={20}/>} 
                   ].map(tab => (
                       <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`p-3 rounded-full transition-all ${activeTab === tab.id ? `bg-gradient-to-r ${theme.btnGradient} text-white shadow-lg` : `${theme.id === 'night' ? 'text-slate-400 hover:text-white' : 'text-gray-400 hover:text-gray-600'}`}`}>{tab.icon}</button>
                   ))}
               </div>
          </div>

          <SimpleInputModal isOpen={modalType === 'memory'} onClose={()=>setModalType(null)} title="Kỷ Niệm Mới" themeId={currentThemeId} fields={[{name:'title', label:'Tiêu đề'}, {name:'date', label:'Ngày', type:'date'}, {name:'image', label:'Ảnh', type: 'image'}, {name:'description', label:'Nội dung', type:'textarea'}]} onSubmit={(d)=>addItem('memories', d)} />
          <SimpleInputModal isOpen={modalType === 'diary'} onClose={()=>setModalType(null)} title="Nhật Ký Mới" themeId={currentThemeId} fields={[{name:'date', label:'Ngày', type:'date'}, {name:'mood', label:'Tâm trạng (happy/sad/love/neutral)'}, {name:'content', label:'Nội dung', type:'textarea'}]} onSubmit={(d)=>addItem('diaries', d)} />
          <SimpleInputModal isOpen={modalType === 'photo'} onClose={()=>setModalType(null)} title="Thêm Ảnh" themeId={currentThemeId} fields={[{name:'url', label:'Ảnh', type: 'image'}]} onSubmit={(d)=>addItem('photos', d)} />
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
        </div>
      )}
    </div>
  );
}