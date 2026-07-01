import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, KeyRound, ArrowRight, ShieldCheck, Volume2, VolumeX, 
  Lock, Unlock, Fingerprint, Crown, Sparkle, Globe, QrCode, Copy, Check, 
  Smartphone, Ticket, ChevronLeft, ChevronRight, Phone, MapPin, Clock, 
  ShoppingBag, Award, Truck, RotateCcw, Camera
} from 'lucide-react';
import QRCode from './QRCode';

interface LuxuryWelcomeGateProps {
  lang: 'en' | 'hi';
  setLang: (lang: 'en' | 'hi') => void;
  onEnter: () => void;
}

export default function LuxuryWelcomeGate({ lang, setLang, onEnter }: LuxuryWelcomeGateProps) {
  const [activeSection, setActiveSection] = useState<'gate' | 'qr'>('gate');
  const [customUrl, setCustomUrl] = useState('https://ais-pre-ms46375hglfgvjchzoetwe-354676809042.asia-east1.run.app');
  const [isCopied, setIsCopied] = useState(false);
  
  const [passcode, setPasscode] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanStatus, setScanStatus] = useState<'idle' | 'scanning' | 'success' | 'failed'>('idle');
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const [particles, setParticles] = useState<{ id: number; x: number; y: number; size: number; duration: number }[]>([]);
  const [showHint, setShowHint] = useState(false);

  // Sliding Poster Carousel state
  const [currentSlide, setCurrentSlide] = useState(0);

  // Audio synthesis using Web Audio API
  const audioCtxRef = useRef<AudioContext | null>(null);

  const initAudio = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  };

  const playSynthesizer = (type: 'tick' | 'success' | 'scan' | 'unlock') => {
    if (!isSoundEnabled) return;
    try {
      initAudio();
      const ctx = audioCtxRef.current;
      if (!ctx) return;

      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      if (type === 'tick') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        gain.gain.setValueAtTime(0.04, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.1);
        osc.start();
        osc.stop(ctx.currentTime + 0.1);
      } else if (type === 'unlock') {
        const freqs = [196.00, 246.94, 293.66, 369.99]; // G3, B3, D4, F#4
        freqs.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, ctx.currentTime);
          osc.connect(gain);
          gain.connect(ctx.destination);
          
          gain.gain.setValueAtTime(0, ctx.currentTime);
          gain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 0.15 + i * 0.05);
          gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.8 + i * 0.1);
          
          osc.start();
          osc.stop(ctx.currentTime + 2.0);
        });
      } else if (type === 'success') {
        const chimeFreqs = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
        chimeFreqs.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.1);
          osc.connect(gain);
          gain.connect(ctx.destination);
          
          gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.1);
          gain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + i * 0.1 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.1 + 0.6);
          
          osc.start(ctx.currentTime + i * 0.1);
          osc.stop(ctx.currentTime + i * 0.1 + 0.7);
        });
      } else if (type === 'scan') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.4);
        
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(400, ctx.currentTime);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        gain.gain.setValueAtTime(0.04, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.4);
        
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
      }
    } catch (e) {
      console.warn("Audio Context blocked:", e);
    }
  };

  // Generate gold particles for absolute luxury look
  useEffect(() => {
    const list = Array.from({ length: 40 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 4 + 1,
      duration: Math.random() * 8 + 6
    }));
    setParticles(list);
  }, []);

  // Automatic slide rotation every 6 seconds
  useEffect(() => {
    const slideInterval = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % 4);
    }, 6000);
    return () => clearInterval(slideInterval);
  }, []);

  // Set the current URL as target website link once loaded
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setCustomUrl(window.location.href);
    }
  }, []);

  // Biometric/Fingerprint Scanning Simulation
  const handleBiometricScan = () => {
    if (isScanning || scanStatus === 'success') return;
    setIsScanning(true);
    setScanStatus('scanning');
    setScanProgress(0);
    setFeedbackMsg(lang === 'en' ? 'Scanning biometric pattern...' : 'बायोमेट्रिक पैटर्न स्कैन किया जा रहा है...');
    playSynthesizer('scan');

    const interval = setInterval(() => {
      setScanProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsScanning(false);
          setScanStatus('success');
          setFeedbackMsg(lang === 'en' ? 'Atelier Access Granted' : 'एटेलियर प्रवेश स्वीकृत');
          playSynthesizer('success');
          
          setTimeout(() => {
            playSynthesizer('unlock');
            onEnter();
          }, 1200);
          return 100;
        }
        if (prev % 15 === 0) {
          playSynthesizer('tick');
        }
        return prev + 5;
      });
    }, 80);
  };

  // Live Check Passcode Change
  const checkPasscode = (code: string) => {
    setPasscode(code);
    const normalized = code.trim().toUpperCase();
    const valids = ['NIRALA', 'SURAJ', 'VIP', 'HAUTE', 'ROYAL', 'FESTIVAL', 'NIRALA2026', 'LOVE'];
    
    if (valids.includes(normalized)) {
      setScanStatus('success');
      setFeedbackMsg(lang === 'en' ? 'VIP Passcode Authenticated! • Access Granted' : 'वीआईपी पासकोड सत्यापित! • प्रवेश स्वीकृत');
      playSynthesizer('success');
      setTimeout(() => {
        playSynthesizer('unlock');
        onEnter();
      }, 1000);
    } else if (normalized.length >= 4) {
      setScanStatus('failed');
      setFeedbackMsg(lang === 'en' ? 'Invalid Atelier Key' : 'अमान्य एटेलियर पासकोड');
    } else {
      setScanStatus('idle');
      setFeedbackMsg('');
    }
  };

  const claimVipAccess = () => {
    playSynthesizer('tick');
    const target = "NIRALA2026";
    let current = "";
    let idx = 0;
    
    const typeInterval = setInterval(() => {
      if (idx < target.length) {
        current += target[idx];
        setPasscode(current);
        playSynthesizer('tick');
        idx++;
      } else {
        clearInterval(typeInterval);
        checkPasscode(target);
      }
    }, 150);
  };

  const handleManualEnter = () => {
    playSynthesizer('unlock');
    onEnter();
  };

  const nextSlide = () => {
    playSynthesizer('tick');
    setCurrentSlide(prev => (prev + 1) % 4);
  };

  const prevSlide = () => {
    playSynthesizer('tick');
    setCurrentSlide(prev => (prev - 1 + 4) % 4);
  };

  return (
    <div className="min-h-screen bg-[#040404] text-white flex flex-col justify-between overflow-x-hidden font-sans selection:bg-red-600 relative">
      
      {/* BACKGROUND PARTICLES & ATMOSPHERICS */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        {particles.map(p => (
          <motion.div
            key={p.id}
            className="absolute rounded-full bg-amber-500/20 blur-[1px]"
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
            }}
            animate={{
              y: ['0vh', '-40vh'],
              opacity: [0, 0.6, 0],
              scale: [1, 1.4, 0.6]
            }}
            transition={{
              duration: p.duration,
              repeat: Infinity,
              ease: "linear"
            }}
          />
        ))}

        <div className="absolute top-1/2 left-1/3 -translate-y-1/2 w-[60vw] h-[60vh] rounded-full bg-red-950/15 blur-[180px]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.012)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.012)_1px,transparent_1px)] bg-[size:40px_40px] opacity-30" />
      </div>

      {/* HEADER BAR */}
      <header className="relative z-20 w-full max-w-7xl mx-auto px-6 py-5 flex justify-between items-center border-b border-white/5 bg-gradient-to-b from-black/90 to-transparent">
        <div className="flex items-center space-x-2.5">
          <div className="w-9 h-9 rounded-full border border-red-600/35 flex items-center justify-center bg-black shadow-[0_0_15px_rgba(220,38,38,0.2)]">
            <span className="text-red-500 font-serif font-black text-base tracking-tighter">N</span>
          </div>
          <div>
            <span className="text-[10px] tracking-[0.4em] font-black text-white block uppercase">NIRALA CLOTH BRAND</span>
            <span className="text-[7px] tracking-[0.2em] text-red-500 block uppercase font-mono">EST. 2026 • ROYAL COLLECTIONS</span>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button 
            onClick={() => {
              setIsSoundEnabled(!isSoundEnabled);
              if (!isSoundEnabled) {
                setTimeout(() => playSynthesizer('tick'), 100);
              }
            }}
            className="p-2 border border-white/10 rounded-full bg-black/60 hover:bg-white/5 text-gray-400 hover:text-white transition-all shadow-[0_2px_10px_rgba(0,0,0,0.5)]"
          >
            {isSoundEnabled ? <Volume2 className="w-4 h-4 text-red-500" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button 
            onClick={() => {
              setLang(lang === 'en' ? 'hi' : 'en');
              playSynthesizer('tick');
            }}
            className="flex items-center space-x-1.5 px-3 py-2 border border-white/10 rounded-full bg-black/60 text-[9px] font-bold tracking-widest text-gray-400 hover:text-white transition-all uppercase"
          >
            <Globe className="w-3.5 h-3.5 text-red-500" />
            <span>{lang === 'en' ? "HINDI" : "ENGLISH"}</span>
          </button>
        </div>
      </header>

      {/* MAIN LAYOUT SPLIT */}
      <main className="relative z-10 w-full max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-10 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center justify-center">
        
        {/* LEFT COLUMN: SWIPEABLE CAROUSEL OF POSTERS (takes 7 columns) */}
        <section className="lg:col-span-7 w-full flex flex-col justify-center space-y-4">
          
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-red-500 animate-spin" />
              <h2 className="text-xs font-mono font-bold uppercase tracking-[0.3em] text-gray-400">
                {lang === 'en' ? "EXCLUSIVE PREVIEWS" : "विशेष गैलरी पूर्वावलोकन"}
              </h2>
            </div>
            {/* Indicators */}
            <div className="flex space-x-1.5">
              {[0, 1, 2, 3].map((idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setCurrentSlide(idx);
                    playSynthesizer('tick');
                  }}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    currentSlide === idx ? 'w-6 bg-red-600' : 'w-2 bg-white/20 hover:bg-white/40'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* SLIDE WINDOW */}
          <div className="relative aspect-[16/10.5] md:aspect-[16/10] bg-neutral-950 border border-white/5 rounded-3xl overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.9)] group">
            
            <AnimatePresence mode="wait">
              {currentSlide === 0 && (
                <motion.div
                  key="user-flyer-slide"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.02 }}
                  transition={{ duration: 0.5 }}
                  className="absolute inset-0 bg-gradient-to-br from-[#020916] via-[#06142c] to-[#01050c] p-4 md:p-6 flex flex-col justify-between select-none relative"
                >
                  {/* Digital Flyer Frame Lines */}
                  <div className="absolute inset-3 border border-amber-500/10 rounded-2xl pointer-events-none" />
                  <div className="absolute inset-4 border border-red-600/5 rounded-2xl pointer-events-none" />

                  {/* FLYER HEADER */}
                  <div className="flex justify-between items-start border-b border-amber-500/15 pb-2.5 z-10">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-1.5">
                        <Crown className="w-5 h-5 text-amber-500" />
                        <h1 className="text-lg md:text-2xl font-black font-serif tracking-wider text-amber-500 uppercase leading-none">
                          NIRALA
                        </h1>
                      </div>
                      <p className="text-[10px] md:text-xs font-serif font-semibold tracking-widest text-white leading-none">
                        CLOTH BRAND
                      </p>
                      <p className="text-[7.5px] md:text-[9px] text-gray-300 italic font-medium pt-0.5">
                        {lang === 'en' ? "“Dress well, express yourself”" : "“अच्छा पहनावा, आपकी पहचान”"}
                      </p>
                    </div>

                    <div className="text-right space-y-1">
                      <div className="inline-block bg-red-600 text-[7px] md:text-[8px] font-black tracking-widest px-2 py-0.5 rounded-md text-white border border-red-500 uppercase">
                        {lang === 'en' ? "OUR DIGITAL STORE" : "हमारी डिजिटल दुकान"}
                      </div>
                      <p className="text-[7px] md:text-[8.5px] tracking-wider text-amber-400 font-mono block">
                        {lang === 'en' ? "SCAN TO EXPLORE ALL" : "स्कैन करें और देखें सभी प्रोडक्ट"}
                      </p>
                    </div>
                  </div>

                  {/* FLYER MIDDLE: GRID COLUMNS */}
                  <div className="grid grid-cols-12 gap-3 md:gap-4 items-center my-auto z-10">
                    
                    {/* Flyer Left Section: Slogans & Badges */}
                    <div className="col-span-7 space-y-2 md:space-y-3">
                      
                      {/* 3 Pillars */}
                      <div className="space-y-1.5">
                        <div className="flex items-center space-x-2 bg-white/[0.03] border border-white/5 rounded-xl px-2.5 py-1.5">
                          <Award className="w-3.5 h-3.5 text-amber-400" />
                          <span className="text-[9.5px] md:text-[11.5px] font-bold tracking-wide text-white">
                            {lang === 'en' ? "Premium Quality guaranteed" : "बेहतरीन क्वालिटी की गारंटी"}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2 bg-white/[0.03] border border-white/5 rounded-xl px-2.5 py-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-red-500 animate-pulse" />
                          <span className="text-[9.5px] md:text-[11.5px] font-bold tracking-wide text-white">
                            {lang === 'en' ? "Styles that suit everyone" : "स्टाइल जो सबको भाए"}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2 bg-white/[0.03] border border-white/5 rounded-xl px-2.5 py-1.5">
                          <Crown className="w-3.5 h-3.5 text-amber-400" />
                          <span className="text-[9.5px] md:text-[11.5px] font-bold tracking-wide text-white">
                            {lang === 'en' ? "Unbeatable value & price" : "उचित एवं किफायती मूल्य"}
                          </span>
                        </div>
                      </div>

                      {/* Store Features list */}
                      <div className="grid grid-cols-2 gap-1 bg-black/40 border border-white/5 p-2 rounded-xl">
                        <div className="text-[8px] md:text-[9.5px] font-mono text-gray-300 flex items-center space-x-1">
                          <span className="text-red-500">✔</span>
                          <span>{lang === 'en' ? "Online Ordering" : "ऑनलाइन ऑर्डर सुविधा"}</span>
                        </div>
                        <div className="text-[8px] md:text-[9.5px] font-mono text-gray-300 flex items-center space-x-1">
                          <span className="text-red-500">✔</span>
                          <span>{lang === 'en' ? "Live Photos/Videos" : "फोटो व वीडियो देखें"}</span>
                        </div>
                        <div className="text-[8px] md:text-[9.5px] font-mono text-gray-300 flex items-center space-x-1">
                          <span className="text-red-500">✔</span>
                          <span>{lang === 'en' ? "Easy Returns" : "रिटर्न और एक्सचेंज"}</span>
                        </div>
                        <div className="text-[8px] md:text-[9.5px] font-mono text-gray-300 flex items-center space-x-1">
                          <span className="text-red-500">✔</span>
                          <span>{lang === 'en' ? "Secure Delivery" : "सुरक्षित डिलीवरी"}</span>
                        </div>
                      </div>

                    </div>

                    {/* Flyer Right Section: Highly detailed scannable QR tag */}
                    <div className="col-span-5 flex flex-col items-center justify-center space-y-2 text-center">
                      <div className="relative p-1.5 bg-white/5 border border-amber-500/20 rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.5)] bg-gradient-to-b from-[#111] to-black">
                        
                        <QRCode value={customUrl} size={110} />
                        
                        {/* Laser scan line anim */}
                        <div className="absolute inset-x-2 h-0.5 bg-red-600/70 top-1/2 shadow-[0_0_10px_rgba(239,68,68,0.7)] pointer-events-none animate-bounce" />
                        
                        {/* Little absolute scan guide tag */}
                        <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 bg-amber-500 text-[6.5px] text-black font-black font-mono tracking-widest px-2 py-0.5 rounded-full border border-black uppercase whitespace-nowrap shadow-md">
                          SCAN ME
                        </div>
                      </div>
                      
                      <div className="pt-2 text-[7.5px] md:text-[8.5px] font-mono text-amber-500 font-bold tracking-widest leading-tight">
                        {lang === 'en' ? "JOIN OUR DIGITAL PLATFORM" : "डिजिटल दुकान से जुड़ें"}
                      </div>
                    </div>

                  </div>

                  {/* FLYER FOOTER: INFO STRIP */}
                  <div className="border-t border-white/15 pt-2.5 grid grid-cols-12 gap-2 text-left z-10 text-[8px] md:text-[9.5px] font-mono text-gray-400">
                    {/* Location */}
                    <div className="col-span-4 flex items-center space-x-1">
                      <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
                      <span className="truncate">{lang === 'en' ? "Sewaikala, Pithora, C.G." : "सेवईकला, पिथौरा महासमुंद"}</span>
                    </div>

                    {/* Phone */}
                    <div className="col-span-4 flex items-center space-x-1 border-l border-white/10 pl-2">
                      <Phone className="w-3.5 h-3.5 text-green-500 shrink-0" />
                      <span className="text-white font-bold">887108450</span>
                    </div>

                    {/* Timings */}
                    <div className="col-span-4 flex items-center space-x-1 border-l border-white/10 pl-2">
                      <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span className="truncate">{lang === 'en' ? "9:00 AM - 9:00 PM" : "9:00 AM से 9:00 PM"}</span>
                    </div>
                  </div>

                  {/* Aesthetic Watermark */}
                  <div className="absolute bottom-16 right-4 opacity-5 pointer-events-none select-none text-right">
                    <span className="text-4xl md:text-5xl font-serif font-black tracking-widest block">NIRALA</span>
                    <span className="text-[12px] tracking-[0.4em] font-bold block">HAUTE</span>
                  </div>
                </motion.div>
              )}

              {currentSlide === 1 && (
                <motion.div
                  key="festive-slide"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.02 }}
                  transition={{ duration: 0.5 }}
                  className="absolute inset-0 select-none"
                >
                  <img
                    src="/src/assets/images/nirala_festive_banner_1782758335953.jpg"
                    alt="Royal Banarasi Festive Banner"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent flex flex-col justify-end p-6 md:p-8 text-left space-y-1.5 md:space-y-2">
                    <span className="text-[8px] md:text-[9.5px] bg-red-600 font-bold text-white tracking-widest px-2.5 py-1 rounded-full uppercase w-max">
                      {lang === 'en' ? "ROYAL BANARASI SERIES" : "शाही बनारसी सिरीज़"}
                    </span>
                    <h3 className="text-xl md:text-2xl font-serif font-black tracking-wide text-white uppercase drop-shadow-md">
                      {lang === 'en' ? "HAUTE FESTIVALS" : "भव्य उत्सव संग"}
                    </h3>
                    <p className="text-xs text-gray-300 font-light max-w-md leading-relaxed drop-shadow-md">
                      {lang === 'en'
                        ? "Elevate your celebrations with custom-woven Banarasi silk sarees and royal gold-embroidered sherwanis."
                        : "हाथ से बुनी बनारसी सिल्क साड़ियों और सोने की कढ़ाई वाले राजसी शेरवानियों से अपने त्योहारों को खास बनाएं।"}
                    </p>
                  </div>
                </motion.div>
              )}

              {currentSlide === 2 && (
                <motion.div
                  key="menswear-slide"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.02 }}
                  transition={{ duration: 0.5 }}
                  className="absolute inset-0 select-none"
                >
                  <img
                    src="/src/assets/images/nirala_menswear_banner_1782758352263.jpg"
                    alt="Designer Menswear Kurta Banner"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent flex flex-col justify-end p-6 md:p-8 text-left space-y-1.5 md:space-y-2">
                    <span className="text-[8px] md:text-[9.5px] bg-amber-500 text-black font-black tracking-widest px-2.5 py-1 rounded-full uppercase w-max">
                      {lang === 'en' ? "MODERN ETHNIC MEN" : "आधुनिक एथनिक संग्रह"}
                    </span>
                    <h3 className="text-xl md:text-2xl font-serif font-black tracking-wide text-white uppercase drop-shadow-md">
                      {lang === 'en' ? "SHARP & CONTEMPORARY" : "आकर्षक एवं मॉडर्न कुर्ता"}
                    </h3>
                    <p className="text-xs text-gray-300 font-light max-w-md leading-relaxed drop-shadow-md">
                      {lang === 'en'
                        ? "Sharp silhouettes, raw silk kurtas, and structured outerwear jackets tailormade for the discerning Indian groom."
                        : "रॉ सिल्क कुर्ते और आधुनिक जैकेट के साथ हर पुरुष की पहचान। बारीक सिलाई और अद्वितीय आराम।"}
                    </p>
                  </div>
                </motion.div>
              )}

              {currentSlide === 3 && (
                <motion.div
                  key="family-slide"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.02 }}
                  transition={{ duration: 0.5 }}
                  className="absolute inset-0 select-none"
                >
                  <img
                    src="/src/assets/images/nirala_family_banner_1782758368745.jpg"
                    alt="Coordinated Family Ethnic Wear"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent flex flex-col justify-end p-6 md:p-8 text-left space-y-1.5 md:space-y-2">
                    <span className="text-[8px] md:text-[9.5px] bg-white text-black font-black tracking-widest px-2.5 py-1 rounded-full uppercase w-max">
                      {lang === 'en' ? "COORDINATED FAMILY LOOKS" : "मैचिंग पारिवारिक ड्रेसेस"}
                    </span>
                    <h3 className="text-xl md:text-2xl font-serif font-black tracking-wide text-white uppercase drop-shadow-md">
                      {lang === 'en' ? "TIMELESS MEMORIES" : "पारिवारिक उत्सव शैली"}
                    </h3>
                    <p className="text-xs text-gray-300 font-light max-w-md leading-relaxed drop-shadow-md">
                      {lang === 'en'
                        ? "Design coordinated festival ensembles for mother, father, and kids to create timeless matching memories."
                        : "माता, पिता और बच्चों के लिए एक जैसे मेल खाते परिधान, जो पारिवारिक उत्सवों में चार चांद लगा देते हैं।"}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* MANUAL LEFT/RIGHT CAROUSEL ARROWS */}
            <button
              onClick={prevSlide}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 w-8 md:w-10 h-8 md:h-10 rounded-full border border-white/10 bg-black/60 hover:bg-black/90 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 shadow-[0_4px_12px_rgba(0,0,0,0.5)] cursor-pointer z-20"
              title="Previous Slide"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={nextSlide}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 w-8 md:w-10 h-8 md:h-10 rounded-full border border-white/10 bg-black/60 hover:bg-black/90 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 shadow-[0_4px_12px_rgba(0,0,0,0.5)] cursor-pointer z-20"
              title="Next Slide"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

          </div>

          {/* Quick info badges below slider */}
          <div className="grid grid-cols-4 gap-2 text-center text-[7px] md:text-[9.5px] font-mono font-semibold tracking-wider text-gray-400">
            <div className="bg-white/[0.02] border border-white/5 py-1.5 px-1 rounded-xl uppercase">
              ✨ {lang === 'en' ? "MEN'S WEAR" : "पुरुषों के वस्त्र"}
            </div>
            <div className="bg-white/[0.02] border border-white/5 py-1.5 px-1 rounded-xl uppercase">
              ✨ {lang === 'en' ? "WOMEN'S WEAR" : "महिलाओं के वस्त्र"}
            </div>
            <div className="bg-white/[0.02] border border-white/5 py-1.5 px-1 rounded-xl uppercase">
              ✨ {lang === 'en' ? "KIDS WEAR" : "बच्चों के वस्त्र"}
            </div>
            <div className="bg-white/[0.02] border border-white/5 py-1.5 px-1 rounded-xl uppercase">
              ✨ {lang === 'en' ? "FESTIVE SEASONS" : "विशेष उत्सव वियर"}
            </div>
          </div>

        </section>

        {/* RIGHT COLUMN: ATELIER INSIGNIA & LOGIN PORTAL (takes 5 columns) */}
        <section className="lg:col-span-5 w-full flex flex-col justify-center space-y-6">
          
          {/* ATELIER INSIGNIA */}
          <div className="text-center space-y-3">
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1 }}
              className="relative inline-block mx-auto"
            >
              <div className="absolute inset-0 rounded-full border border-red-600/25 scale-125 animate-pulse" />
              <div className="w-14 h-14 rounded-full bg-black border border-red-600/40 flex items-center justify-center relative z-10 shadow-[0_0_15px_rgba(220,38,38,0.1)]">
                <span className="text-2xl font-serif font-black tracking-tight text-white">N</span>
              </div>
            </motion.div>

            <div className="space-y-1">
              <h1 className="text-2xl font-serif font-black tracking-[0.3em] text-white uppercase leading-none">
                NIRALA
              </h1>
              <p className="text-[9px] tracking-[0.4em] text-red-500 uppercase font-bold">
                {lang === 'en' ? "HAUTE COUTURE" : "उच्च फैशन एटेलियर"}
              </p>
            </div>
            
            <p className="text-[11px] text-gray-400 font-light max-w-xs mx-auto leading-relaxed">
              {lang === 'en' 
                ? "Connecting core heritage and sharp luxury fits. Handcrafted with precision."
                : "बनारसी विरासत और आधुनिक शार्प फिट ड्रेसेस का संगम। प्रामाणिक शिल्प कौशल, वीआईपी प्रवेश।"}
            </p>
          </div>

          {/* SECURITY & ENTRANCE PLATFORM */}
          <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-5 md:p-6 space-y-5 backdrop-blur-xl relative overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.8)]">
            {/* Laser Line Accent */}
            <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-red-600 to-transparent animate-pulse" />
            
            {/* Screen Tab Headers */}
            <div className="flex justify-center space-x-3 border-b border-white/5 pb-3.5">
              <button
                onClick={() => {
                  setActiveSection('gate');
                  playSynthesizer('tick');
                }}
                className={`text-[9.5px] tracking-widest font-bold uppercase flex items-center space-x-1 px-3 py-1.5 rounded-xl transition-all ${
                  activeSection === 'gate'
                    ? 'bg-red-500/10 border border-red-500/30 text-white'
                    : 'text-gray-500 hover:text-gray-300 border border-transparent'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5 text-red-500" />
                <span>{lang === 'en' ? "SECURE ACCESS" : "सुरक्षित प्रवेश"}</span>
              </button>

              <button
                onClick={() => {
                  setActiveSection('qr');
                  playSynthesizer('tick');
                }}
                className={`text-[9.5px] tracking-widest font-bold uppercase flex items-center space-x-1 px-3 py-1.5 rounded-xl transition-all ${
                  activeSection === 'qr'
                    ? 'bg-red-500/10 border border-red-500/30 text-white'
                    : 'text-gray-500 hover:text-gray-300 border border-transparent'
                }`}
              >
                <QrCode className="w-3.5 h-3.5 text-red-500" />
                <span>{lang === 'en' ? "MOBILE PASS" : "मोबाइल पास"}</span>
              </button>
            </div>

            <AnimatePresence mode="wait">
              {activeSection === 'gate' ? (
                <motion.div
                  key="gate-view"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="space-y-4"
                >
                  {/* VIP CODE CARD */}
                  <div className="space-y-3.5 text-left">
                    <label className="block text-[9.5px] tracking-widest text-gray-400 uppercase font-bold">
                      {lang === 'en' ? "ENTER ATELIER PASSCODE" : "एटेलियर पासकोड दर्ज करें"}
                    </label>
                    <div className="relative">
                      <input 
                        type="text" 
                        value={passcode}
                        onChange={(e) => checkPasscode(e.target.value)}
                        placeholder={lang === 'en' ? "Enter Secret Passcode..." : "गुप्त पासकोड दर्ज करें..."}
                        className={`w-full bg-black/60 border rounded-2xl px-5 py-3.5 text-xs font-mono tracking-widest text-center text-amber-500 placeholder-gray-600 focus:outline-none transition-all duration-300 ${
                          scanStatus === 'success' 
                            ? 'border-green-600/50 shadow-[0_0_20px_rgba(22,163,74,0.15)] bg-green-950/5' 
                            : scanStatus === 'failed'
                            ? 'border-red-600/50 shadow-[0_0_20px_rgba(220,38,38,0.15)] bg-red-950/5'
                            : 'border-white/10 focus:border-red-600/50'
                        }`}
                      />
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center">
                        {scanStatus === 'success' && <ShieldCheck className="w-5 h-5 text-green-500 animate-bounce" />}
                        {scanStatus === 'failed' && <Lock className="w-4 h-4 text-red-500" />}
                        {scanStatus === 'idle' && <Unlock className="w-4 h-4 text-gray-500" />}
                      </div>
                    </div>

                    {feedbackMsg && (
                      <p className={`text-[10px] text-center font-mono ${
                        scanStatus === 'success' ? 'text-green-500 font-bold animate-pulse' : 'text-red-500'
                      }`}>
                        {feedbackMsg}
                      </p>
                    )}
                  </div>

                  {/* FINGERPRINT BIOMETRIC SCANNER */}
                  <div className="flex flex-col items-center space-y-2.5 py-1.5 border-t border-b border-white/5">
                    <span className="text-[8.5px] tracking-widest text-gray-500 uppercase font-mono">
                      {lang === 'en' ? "OR USE BIOMETRIC SCANNER" : "या बायोमेट्रिक स्कैनर उपयोग करें"}
                    </span>

                    <button
                      onClick={handleBiometricScan}
                      disabled={isScanning || scanStatus === 'success'}
                      className={`group relative w-14 h-14 rounded-full flex items-center justify-center border transition-all duration-500 cursor-pointer ${
                        isScanning 
                          ? 'bg-red-950/40 border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.3)] animate-pulse'
                          : scanStatus === 'success'
                          ? 'bg-green-950/40 border-green-500 shadow-[0_0_20px_rgba(34,197,94,0.3)]'
                          : 'bg-black hover:bg-neutral-900 border-white/10 hover:border-red-600/50'
                      }`}
                    >
                      {isScanning && (
                        <div className="absolute inset-x-0 top-0 h-[2px] bg-red-500 animate-bounce opacity-90" />
                      )}
                      <Fingerprint className={`w-7 h-7 transition-colors duration-500 ${
                        isScanning ? 'text-red-500' : scanStatus === 'success' ? 'text-green-500' : 'text-gray-400 group-hover:text-red-500'
                      }`} />
                      {isScanning && (
                        <span className="absolute inset-0 rounded-full border border-red-500 animate-ping opacity-20" />
                      )}
                    </button>
                    
                    {isScanning && (
                      <div className="w-36 bg-white/5 h-1 rounded-full overflow-hidden">
                        <div className="bg-red-600 h-full transition-all duration-75" style={{ width: `${scanProgress}%` }} />
                      </div>
                    )}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="qr-view"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="space-y-4"
                >
                  {/* 3D APPAREL HANGTAG */}
                  <div className="relative mx-auto max-w-[240px] bg-gradient-to-b from-[#111] to-[#060606] border border-amber-500/20 rounded-2xl p-4 shadow-[0_15px_30px_rgba(0,0,0,0.6)] text-center space-y-3.5">
                    
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 flex flex-col items-center">
                      <div className="w-2.5 h-2.5 rounded-full bg-black border border-amber-500/40 flex items-center justify-center">
                        <div className="w-1 h-1 rounded-full bg-red-600" />
                      </div>
                      <div className="w-[1px] h-3 bg-gradient-to-b from-red-600 to-amber-500/40" />
                    </div>

                    <div className="border-b border-white/5 pb-2">
                      <div className="flex items-center justify-center space-x-1">
                        <Ticket className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                        <span className="text-[8.5px] tracking-[0.3em] font-mono text-amber-500 uppercase font-black">NIRALA PASS</span>
                      </div>
                      <p className="text-[7.5px] tracking-widest text-gray-500 mt-0.5">EST. 2026 • ROYAL HAUTE VIP</p>
                    </div>

                    <div className="relative group mx-auto inline-block p-1 bg-white/5 rounded-2xl border border-white/10">
                      <QRCode value={customUrl} size={110} />
                      <div className="absolute inset-x-2 h-0.5 bg-red-600/70 top-1/2 shadow-[0_0_10px_rgba(239,68,68,0.7)] pointer-events-none animate-bounce" />
                    </div>

                    <div className="pt-1.5 border-t border-white/5">
                      <div className="relative h-6 w-full overflow-hidden bg-white/5 border border-white/10 rounded-lg flex items-center justify-center">
                        <div className="absolute inset-x-3 inset-y-1 flex justify-between opacity-70">
                          <div className="w-[2px] h-full bg-white" />
                          <div className="w-[1px] h-full bg-white" />
                          <div className="w-[3px] h-full bg-white" />
                          <div className="w-[1px] h-full bg-white" />
                          <div className="w-[4px] h-full bg-white" />
                          <div className="w-[1px] h-full bg-white" />
                          <div className="w-[2px] h-full bg-white" />
                          <div className="w-[1px] h-full bg-white" />
                          <div className="w-[3px] h-full bg-white" />
                        </div>
                        <div className="absolute inset-x-0 h-[1px] bg-red-500/80 shadow-[0_0_8px_rgba(239,68,68,0.8)] animate-pulse" />
                      </div>
                      <span className="block text-[7.5px] font-mono tracking-[0.2em] text-amber-500/80 uppercase mt-1">NIRALA-VIP-CARD-2026</span>
                    </div>
                  </div>

                  {/* DYNAMIC URL LINK MANAGER */}
                  <div className="space-y-2.5 text-left">
                    <div className="space-y-1">
                      <label className="block text-[9px] tracking-widest text-gray-400 uppercase font-bold flex justify-between items-center">
                        <span>{lang === 'en' ? "TARGET WEBSITE LINK" : "लक्षित वेबसाइट लिंक"}</span>
                        <span className="text-red-500 text-[8px] font-mono lowercase">100% scannable</span>
                      </label>
                      <div className="flex space-x-1.5">
                        <input 
                          type="text" 
                          value={customUrl}
                          onChange={(e) => setCustomUrl(e.target.value)}
                          placeholder="https://..."
                          className="flex-1 bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-gray-300 focus:outline-none focus:border-red-600/50"
                        />
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(customUrl);
                            setIsCopied(true);
                            playSynthesizer('success');
                            setTimeout(() => setIsCopied(false), 2000);
                          }}
                          className="px-3 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 hover:border-amber-500/40 text-amber-500 transition-all flex items-center justify-center"
                        >
                          {isCopied ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* DIRECT SYSTEM BYPASS ENTER BUTTON */}
            <div className="space-y-2.5 pt-1.5">
              <button
                onClick={handleManualEnter}
                className="w-full bg-gradient-to-r from-red-600 to-red-800 hover:from-red-700 hover:to-red-900 text-white font-bold text-xs uppercase tracking-widest py-3.5 rounded-2xl transition-all duration-300 hover:shadow-[0_0_25px_rgba(239,68,68,0.4)] flex items-center justify-center space-x-1.5 group cursor-pointer"
              >
                <span>{lang === 'en' ? "ENTER ATELIER NOW" : "एटेलियर में प्रवेश करें"}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              {/* QUICK PASS GENERATION */}
              <div className="flex justify-between items-center text-[9px]">
                <button 
                  onClick={claimVipAccess}
                  className="text-amber-500 hover:text-amber-400 transition-colors font-semibold uppercase tracking-wider flex items-center space-x-1 border border-amber-500/10 hover:border-amber-500/35 bg-amber-500/5 px-2.5 py-1.5 rounded-xl"
                >
                  <Crown className="w-3.5 h-3.5 text-amber-500 animate-bounce" />
                  <span>{lang === 'en' ? "GET VIP TICKET" : "मुफ्त वीआईपी टिकट"}</span>
                </button>

                <button 
                  onClick={() => setShowHint(!showHint)}
                  className="text-gray-500 hover:text-white transition-colors uppercase tracking-wider underline underline-offset-4"
                >
                  {lang === 'en' ? "NEED KEY?" : "कोड चाहिए?"}
                </button>
              </div>

              {/* VIP hint list */}
              <AnimatePresence>
                {showHint && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="bg-black/50 border border-white/5 rounded-2xl p-3 text-[9px] text-left text-gray-400 space-y-1 font-mono"
                  >
                    <p className="text-amber-500 font-bold uppercase tracking-wider">Available VIP Passcodes:</p>
                    <div className="grid grid-cols-2 gap-1 pt-0.5 text-[10px] text-white">
                      <span>🗝️ NIRALA</span>
                      <span>🗝️ SURAJ</span>
                      <span>🗝️ VIP</span>
                      <span>🗝️ ROYAL</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

          </div>

        </section>

      </main>

      {/* FOOTER METRICS */}
      <footer className="relative z-20 w-full max-w-7xl mx-auto px-6 py-5 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center text-[9px] text-gray-500 tracking-wider bg-black/90 font-mono">
        <div className="flex items-center space-x-2">
          <span className="inline-block w-2 h-2 rounded-full bg-red-600 animate-ping" />
          <span>{lang === 'en' ? "ATELIER SECURE PORTAL ONLINE" : "निराला सुरक्षित मुख्य पोर्टल ऑनलाइन"}</span>
        </div>
        <div className="mt-1.5 sm:mt-0">
          <span>{lang === 'en' ? "EST. 2026 • ROYAL HAUTE COUTURE" : "स्था. २०२६ • रॉयल उच्च फैशन"}</span>
        </div>
      </footer>

    </div>
  );
}
