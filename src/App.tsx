import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sprout, 
  Clock, 
  ArrowRight, 
  History, 
  Sparkles, 
  Lightbulb, 
  AlertCircle, 
  CheckCircle2, 
  Pause, 
  Play, 
  RotateCcw, 
  Edit2, 
  Trash2,
  HelpCircle,
  TrendingUp,
  TrendingDown,
  ArrowUp,
  ArrowDown,
  Minus,
  RefreshCw,
  Award
} from 'lucide-react';

// Predefined educational seed ideas
const CURATED_SEEDS = [
  {
    id: 'homework-weekends',
    title: 'Should homework be banned on weekends?',
    context: 'Weekend homework cut into family time and play, but some say it keeps your brain active. Write a persuasive essay thesis statement and back it up with strong reasons.'
  },
  {
    id: 'school-uniforms',
    title: 'Should school uniforms be mandatory?',
    context: 'Uniforms might reduce bullying and make school mornings simpler, but they stop students from showing personal style. Formulate a convincing essay argument.'
  },
  {
    id: 'social-media-age',
    title: 'Should social media have an age limit of 16?',
    context: 'Social media keeps friends connected, but it can cause distraction and stress for younger students. Create a balanced and detailed claim supporting your stance.'
  },
  {
    id: 'phones-in-class',
    title: 'Should school ban cell phones during school hours?',
    context: 'Phones can be useful for emergencies, but they are often a huge distraction in class. Write a highly persuasive thesis statement about this issue.'
  }
];

interface Iteration {
  id: string;
  version: number;
  timestamp: string;
  secondsRemaining: number;
  text: string;
  wordCount: number;
  characterCount: number;
  qualityAnalysis: {
    score: number; // 0 to 100
    grade: 'Excellent' | 'Good' | 'Average' | 'Poor';
    feedback: string;
    metrics: {
      depth: number;
      originality: number;
      clarity: number;
    };
    rawNovelty?: number;
    rawSpecificity?: number;
    rawFeasibility?: number;
  };
}

// Encouraging final evaluation messages based on reached plant growth state
const getFinalFeedbackMessage = (score: number) => {
  if (score >= 81) {
    return {
      title: "👑 Master Essayist!",
      message: "Magnificent job! Your thesis statement has fully bloomed! It is incredibly persuasive, backed by robust reasons, and written in a beautiful, engaging voice. You've mastered this essay topic!",
      color: "text-emerald-400 border-emerald-900/40 bg-emerald-950/20"
    };
  }
  if (score >= 61) {
    return {
      title: "📈 Strong Argumentator!",
      message: "Fantastic effort! Your plant is growing strong with green leaves. Your argument is logical, clear, and includes solid details. Just a tiny bit more voice or hook could trigger a full flower bloom!",
      color: "text-green-400 border-green-900/40 bg-green-950/20"
    };
  }
  if (score >= 41) {
    return {
      title: "🌱 Growing Thinker!",
      message: "Good progress! Your plant has branched out. Your thesis has a clear stance, but needs more concrete evidence or a stronger reason to hold up a powerful essay.",
      color: "text-amber-400 border-amber-900/40 bg-amber-950/20"
    };
  }
  if (score >= 21) {
    return {
      title: "☘️ Fresh Sprout!",
      message: "A promising start! Your plant is a fresh sprout. Try to avoid simple 'yes' or 'no' statements—add specific reasons to make your claim sound convincing.",
      color: "text-yellow-400 border-yellow-900/40 bg-yellow-950/20"
    };
  }
  return {
    title: "⚠️ Needs Nourishment!",
    message: "Don't give up! Your plant needs more nourishment. Vague or repetitive arguments make the claim weak. Think about a real-world reason and try again!",
    color: "text-rose-400 border-rose-900/40 bg-rose-950/20"
  };
};

// Function to redraw/render the SVG plant based on which state the score falls into
function updatePlant(score: number, isWilted: boolean = false) {
  if (score <= 20) {
    // State 1 (0–20): bare wilting stem, drooping slightly, gray-green color
    return (
      <svg width="100%" height="100%" viewBox="0 0 240 240" className="mx-auto select-none">
        {/* Pot and Soil */}
        <path d="M 80 210 L 160 210 L 150 235 L 90 235 Z" fill="#64748B" />
        <ellipse cx="120" cy="210" rx="35" ry="5" fill="#475569" />
        
        {/* Wilting Stem (gray-green color, drooping) */}
        <path 
          d="M 120 210 C 110 160, 80 145, 75 155" 
          fill="none" 
          stroke="#8A9A86" 
          strokeWidth="5.5" 
          strokeLinecap="round" 
        />
        
        {/* Tiny drooped gray-green leaf at the tip - REMOVED if wilted */}
        {!isWilted && (
          <path 
            d="M 75 155 C 65 160, 60 170, 65 175 C 70 175, 77 165, 75 155" 
            fill="#94A3B8" 
            stroke="#64748B" 
            strokeWidth="1.5" 
          />
        )}
        
        {/* Second tiny drooped leaf */}
        <path 
          d="M 98 178 C 91 183, 88 191, 93 195 C 98 195, 101 187, 98 178" 
          fill="#94A3B8" 
          stroke="#64748B" 
          strokeWidth="1.5" 
        />
        
        {/* Little wilt droplet effects */}
        <circle cx="67" cy="187" r="2.5" fill="#38BDF8" opacity="0.6" />
        <circle cx="104" cy="201" r="1.5" fill="#38BDF8" opacity="0.4" />
      </svg>
    );
  } else if (score <= 40) {
    // State 2 (21–40): upright stem + 2 small leaves, pale green
    return (
      <svg width="100%" height="100%" viewBox="0 0 240 240" className="mx-auto select-none">
        {/* Pot and Soil */}
        <path d="M 80 210 L 160 210 L 150 235 L 90 235 Z" fill="#64748B" />
        <ellipse cx="120" cy="210" rx="35" ry="5" fill="#475569" />

        {/* Upright pale-green stem */}
        <path 
          d="M 120 210 Q 123 150, 117 105" 
          fill="none" 
          stroke="#75e19d" 
          strokeWidth="6" 
          strokeLinecap="round" 
        />

        {/* Left Leaf (pale green) - REMOVED if wilted */}
        {!isWilted && (
          <path 
            d="M 121 160 C 98 155, 93 135, 121 145 Z" 
            fill="#BBF7D0" 
            stroke="#059669" 
            strokeWidth="1.5" 
          />
        )}
        
        {/* Right Leaf (pale green) */}
        <path 
          d="M 119 130 C 139 125, 144 110, 117 120 Z" 
          fill="#BBF7D0" 
          stroke="#059669" 
          strokeWidth="1.5" 
        />
      </svg>
    );
  } else if (score <= 60) {
    // State 3 (41–60): trunk + 3 branches + leaf clusters, medium green
    return (
      <svg width="100%" height="100%" viewBox="0 0 240 240" className="mx-auto select-none">
        {/* Pot and Soil */}
        <path d="M 80 210 L 160 210 L 150 235 L 90 235 Z" fill="#475569" />
        <ellipse cx="120" cy="210" rx="38" ry="6" fill="#334155" />

        {/* Medium wooden trunk */}
        <path 
          d="M 120 210 Q 120 140, 116 95" 
          fill="none" 
          stroke="#78350F" 
          strokeWidth="8" 
          strokeLinecap="round" 
        />

        {/* 3 Branches */}
        {/* Left Branch */}
        <path 
          d="M 120 160 Q 95 150, 80 130" 
          fill="none" 
          stroke="#78350F" 
          strokeWidth="5" 
          strokeLinecap="round" 
        />

        {/* Right Branch */}
        <path 
          d="M 118 135 Q 145 125, 155 105" 
          fill="none" 
          stroke="#78350F" 
          strokeWidth="4" 
          strokeLinecap="round" 
        />

        {/* Top Branch */}
        <path 
          d="M 116 100 Q 110 80, 120 65" 
          fill="none" 
          stroke="#78350F" 
          strokeWidth="4" 
          strokeLinecap="round" 
        />

        {/* Leaf Cluster Left Branch (Medium Green) */}
        <g transform="translate(80, 130)">
          <path d="M 0 0 C -15 -10, -20 5, 0 5 Z" fill="#4ADE80" stroke="#15803D" strokeWidth="1" />
          <path d="M 0 0 C -5 -20, 10 -15, 0 5 Z" fill="#4ADE80" stroke="#15803D" strokeWidth="1" />
          {/* One leaf path REMOVED if wilted */}
          {!isWilted && <path d="M 0 0 C 15 -5, 10 15, -5 5 Z" fill="#22C55E" stroke="#15803D" strokeWidth="1" />}
        </g>

        {/* Leaf Cluster Right Branch (Medium Green) */}
        <g transform="translate(155, 105)">
          <path d="M 0 0 C 15 -10, 20 5, 0 5 Z" fill="#4ADE80" stroke="#15803D" strokeWidth="1" />
          <path d="M 0 0 C 5 -20, -10 -15, 0 5 Z" fill="#22C55E" stroke="#15803D" strokeWidth="1" />
          <path d="M 0 0 C -15 -5, -10 15, 5 5 Z" fill="#4ADE80" stroke="#15803D" strokeWidth="1" />
        </g>

        {/* Leaf Cluster Top Branch (Medium Green) */}
        <g transform="translate(120, 65)">
          <path d="M 0 0 C -10 -15, 10 -15, 0 5 Z" fill="#4ADE80" stroke="#15803D" strokeWidth="1" />
          <path d="M 0 0 C -15 -5, -5 10, 0 0 Z" fill="#22C55E" stroke="#15803D" strokeWidth="1" />
          <path d="M 0 0 C 15 -5, 5 10, 0 0 Z" fill="#16A342" stroke="#15803D" strokeWidth="1" />
        </g>
      </svg>
    );
  } else if (score <= 80) {
    // State 4 (61–80): full tree + more branches + richer green leaves
    return (
      <svg width="100%" height="100%" viewBox="0 0 240 240" className="mx-auto select-none">
        {/* Pot and Soil */}
        <path d="M 80 210 L 160 210 L 150 235 L 90 235 Z" fill="#334155" />
        <ellipse cx="120" cy="210" rx="38" ry="6" fill="#1E293B" />

        {/* Trunk */}
        <path 
          d="M 120 210 Q 120 130, 115 80" 
          fill="none" 
          stroke="#78350F" 
          strokeWidth="11" 
          strokeLinecap="round" 
        />

        {/* Branches */}
        <path d="M 120 165 Q 90 155, 75 135" fill="none" stroke="#78350F" strokeWidth="6" strokeLinecap="round" />
        <path d="M 95 157 Q 85 140, 68 145" fill="none" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
        <path d="M 120 145 Q 150 135, 165 115" fill="none" stroke="#78350F" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M 140 138 Q 155 125, 172 132" fill="none" stroke="#78350F" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M 118 115 Q 95 100, 85 85" fill="none" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
        <path d="M 117 95 Q 140 85, 150 70" fill="none" stroke="#78350F" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M 115 80 Q 115 65, 120 50" fill="none" stroke="#78350F" strokeWidth="4.5" strokeLinecap="round" />

        {/* Richer Green Leaf Clusters */}
        <g transform="translate(75, 135)">
          <circle cx="0" cy="0" r="16" fill="#16A34A" opacity="0.9" />
          <circle cx="-10" cy="-5" r="12" fill="#15803D" opacity="0.95" />
          <circle cx="8" cy="-8" r="11" fill="#22C55E" opacity="0.9" />
          {/* One leaf node REMOVED if wilted */}
          {!isWilted && <circle cx="5" cy="8" r="13" fill="#166534" opacity="0.9" />}
        </g>
        <g transform="translate(68, 145)">
          <circle cx="0" cy="0" r="10" fill="#166534" opacity="0.95" />
          <circle cx="5" cy="-5" r="8" fill="#15803D" opacity="0.9" />
        </g>
        <g transform="translate(165, 115)">
          <circle cx="0" cy="0" r="17" fill="#16A34A" opacity="0.9" />
          <circle cx="10" cy="-6" r="13" fill="#15803D" opacity="0.95" />
          <circle cx="-8" cy="-8" r="12" fill="#22C55E" opacity="0.9" />
          <circle cx="-5" cy="8" r="12" fill="#166534" opacity="0.9" />
        </g>
        <g transform="translate(85, 85)">
          <circle cx="0" cy="0" r="15" fill="#15803D" opacity="0.95" />
          <circle cx="-8" cy="-6" r="11" fill="#22C55E" opacity="0.9" />
          <circle cx="6" cy="6" r="10" fill="#166534" opacity="0.9" />
        </g>
        <g transform="translate(150, 70)">
          <circle cx="0" cy="0" r="14" fill="#22C55E" opacity="0.95" />
          <circle cx="8" cy="-5" r="11" fill="#15803D" opacity="0.9" />
          <circle cx="-6" cy="6" r="10" fill="#166534" opacity="0.9" />
        </g>
        <g transform="translate(120, 50)">
          <circle cx="0" cy="0" r="16" fill="#15803D" opacity="0.9" />
          <circle cx="-8" cy="-8" r="13" fill="#22C55E" opacity="0.95" />
          <circle cx="8" cy="-6" r="12" fill="#4ADE80" opacity="0.9" />
          <circle cx="0" cy="10" r="11" fill="#166534" opacity="0.9" />
        </g>
      </svg>
    );
  } else {
    // State 5 (81–100): full tree + yellow flower bloom at the top, deep green leaves
    return (
      <svg width="100%" height="100%" viewBox="0 0 240 240" className="mx-auto select-none">
        {/* Background particle sparkles */}
        <g opacity="0.8">
          <path d="M 60 50 L 63 55 L 68 56 L 63 57 L 60 62 L 57 57 L 52 56 L 57 55 Z" fill="#FBBF24" />
          <path d="M 180 40 L 182 43 L 187 44 L 182 45 L 180 48 L 178 45 L 173 44 L 178 43 Z" fill="#FBBF24" />
          <path d="M 195 100 L 196 102 L 200 103 L 196 104 L 195 106 L 194 104 L 190 103 L 194 102 Z" fill="#F59E0B" />
        </g>

        {/* Pot and Soil */}
        <path d="M 80 210 L 160 210 L 150 235 L 90 235 Z" fill="#1E293B" />
        <ellipse cx="120" cy="210" rx="38" ry="6" fill="#0F172A" />

        {/* Mature trunk */}
        <path 
          d="M 120 210 Q 120 130, 115 80" 
          fill="none" 
          stroke="#451A03" 
          strokeWidth="13" 
          strokeLinecap="round" 
        />

        {/* Branches */}
        <path d="M 120 165 Q 85 155, 70 135" fill="none" stroke="#451A03" strokeWidth="7" strokeLinecap="round" />
        <path d="M 95 157 Q 80 135, 62 140" fill="none" stroke="#451A03" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M 120 145 Q 155 135, 170 110" fill="none" stroke="#451A03" strokeWidth="6.5" strokeLinecap="round" />
        <path d="M 142 138 Q 160 120, 178 128" fill="none" stroke="#451A03" strokeWidth="4" strokeLinecap="round" />
        <path d="M 118 110 Q 90 95, 80 75" fill="none" stroke="#451A03" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M 117 90 Q 145 80, 155 60" fill="none" stroke="#451A03" strokeWidth="5" strokeLinecap="round" />
        <path d="M 115 80 Q 115 60, 120 45" fill="none" stroke="#451A03" strokeWidth="5" strokeLinecap="round" />

        {/* Deep green healthy leaf clusters */}
        <g transform="translate(70, 135)">
          <circle cx="0" cy="0" r="18" fill="#15803D" opacity="0.95" />
          <circle cx="-12" cy="-6" r="14" fill="#166534" opacity="0.95" />
          <circle cx="10" cy="-10" r="12" fill="#22C55E" opacity="0.9" />
          {/* One leaf node REMOVED if wilted */}
          {!isWilted && <circle cx="6" cy="10" r="14" fill="#14532D" opacity="0.95" />}
        </g>
        <g transform="translate(62, 140)">
          <circle cx="0" cy="0" r="12" fill="#14532D" opacity="0.95" />
          <circle cx="6" cy="-6" r="9" fill="#15803D" opacity="0.9" />
        </g>
        <g transform="translate(170, 110)">
          <circle cx="0" cy="0" r="19" fill="#15803D" opacity="0.95" />
          <circle cx="12" cy="-8" r="14" fill="#166534" opacity="0.95" />
          <circle cx="-10" cy="-10" r="13" fill="#22C55E" opacity="0.9" />
          <circle cx="-6" cy="10" r="13" fill="#14532D" opacity="0.95" />
        </g>
        <g transform="translate(80, 75)">
          <circle cx="0" cy="0" r="16" fill="#166534" opacity="0.95" />
          <circle cx="-10" cy="-6" r="12" fill="#15803D" opacity="0.9" />
          <circle cx="8" cy="6" r="11" fill="#14532D" opacity="0.95" />
        </g>
        <g transform="translate(155, 60)">
          <circle cx="0" cy="0" r="15" fill="#15803D" opacity="0.95" />
          <circle cx="10" cy="-5" r="12" fill="#166534" opacity="0.95" />
          <circle cx="-6" cy="6" r="11" fill="#14532D" opacity="0.95" />
        </g>
        <g transform="translate(120, 52)">
          <circle cx="0" cy="0" r="16" fill="#166534" opacity="0.95" />
          <circle cx="-10" cy="-10" r="13" fill="#15803D" opacity="0.95" />
          <circle cx="10" cy="-8" r="12" fill="#22C55E" opacity="0.9" />
          <circle cx="0" cy="12" r="12" fill="#14532D" opacity="0.95" />
        </g>

        {/* Yellow flower bloom at the top tip (120, 42) */}
        <g transform="translate(120, 42)">
          {/* Petals */}
          <ellipse cx="0" cy="-12" rx="6" ry="10" fill="#FBBF24" stroke="#D97706" strokeWidth="1" />
          <ellipse cx="0" cy="12" rx="6" ry="10" fill="#FBBF24" stroke="#D97706" strokeWidth="1" />
          <ellipse cx="-12" cy="0" rx="10" ry="6" fill="#FBBF24" stroke="#D97706" strokeWidth="1" />
          <ellipse cx="12" cy="0" rx="10" ry="6" fill="#FBBF24" stroke="#D97706" strokeWidth="1" />
          
          <g transform="rotate(45)">
            <ellipse cx="0" cy="-11" rx="5" ry="9" fill="#F59E0B" stroke="#D97706" strokeWidth="1" />
            <ellipse cx="0" cy="11" rx="5" ry="9" fill="#F59E0B" stroke="#D97706" strokeWidth="1" />
            <ellipse cx="-11" cy="0" rx="9" ry="5" fill="#F59E0B" stroke="#D97706" strokeWidth="1" />
            <ellipse cx="11" cy="0" rx="9" ry="5" fill="#F59E0B" stroke="#D97706" strokeWidth="1" />
          </g>

          {/* Flower Center */}
          <circle cx="0" cy="0" r="6" fill="#EF4444" />
          <circle cx="0" cy="0" r="4.5" fill="#FBBF24" />
        </g>
      </svg>
    );
  }
}

export default function App() {
  // Teacher Setup states
  const [isGameStarted, setIsGameStarted] = useState<boolean>(false);
  const [setupSeedIdea, setSetupSeedIdea] = useState<string>("Use AI to improve how teachers give feedback to students");
  const [gameDuration, setGameDuration] = useState<number>(300); // Default is 5 mins (300s)

  // Game states
  const [currentSeedIndex, setCurrentSeedIndex] = useState(0);
  const [customSeedText, setCustomSeedText] = useState('');
  const [isChangingSeed, setIsChangingSeed] = useState(false);
  const [previewScore, setPreviewScore] = useState<number | null>(null);
  
  const [inputText, setInputText] = useState('');
  const [iterations, setIterations] = useState<Iteration[]>([]);
  const [runningHealth, setRunningHealth] = useState<number>(0);
  const [isScoring, setIsScoring] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string | null>(null);
  
  // Timer states
  const [timeLeft, setTimeLeft] = useState(300); // Dynamic based on gameDuration
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [cooldownLeft, setCooldownLeft] = useState<number>(0);

  // Insights states
  const [insights, setInsights] = useState<{title: string, body: string}[]>([]);
  const [isLoadingInsights, setIsLoadingInsights] = useState(false);
  const [insightsError, setInsightsError] = useState<string | null>(null);

  // Fetch writing coach insights when game finishes
  useEffect(() => {
    if (timeLeft === 0 && iterations.length > 0 && insights.length === 0 && !isLoadingInsights && !insightsError) {
      setIsLoadingInsights(true);
      fetch('/api/insights', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          history: [...iterations].reverse()
        })
      })
      .then(res => {
        if (!res.ok) throw new Error("Failed to load insights");
        return res.json();
      })
      .then(data => {
        setInsights(data);
        setIsLoadingInsights(false);
      })
      .catch(err => {
        console.error("Insights load error:", err);
        setInsightsError("Could not retrieve AI coach insights. Please try again.");
        setIsLoadingInsights(false);
      });
    }
  }, [timeLeft, iterations.length, insights.length, isLoadingInsights, insightsError]);

  // Cooldown Countdown Logic
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (cooldownLeft > 0) {
      interval = setInterval(() => {
        setCooldownLeft((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [cooldownLeft]);
  
  // App instructions/tips
  const [currentTipIndex, setCurrentTipIndex] = useState(0);
  
  const tips = [
    "💡 Tip: Be specific! Vague arguments like 'it is bad' don't provide enough detail or evidence for your plant to grow.",
    "💡 Tip: Add logical reasoning. Why do you believe your claim? What is a strong real-world example?",
    "💡 Tip: Introduce a clear hook or original voice to make your essay argument interesting and engaging for a reader.",
    "💡 Tip: Iterate incrementally. Build upon your previous thesis statements rather than starting from scratch each time!"
  ];
  
  // Rotate tips every 12 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTipIndex((prev) => (prev + 1) % tips.length);
    }, 12000);
    return () => clearInterval(interval);
  }, []);

  // Timer Countdown Logic
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isTimerActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsTimerActive(false);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerActive, timeLeft]);

  // Format timer values
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Launch the main game from Setup Screen
  const handleStartGame = (e: React.FormEvent) => {
    e.preventDefault();
    if (!setupSeedIdea.trim()) return;

    setCustomSeedText(setupSeedIdea.trim());
    setTimeLeft(gameDuration);
    setIterations([]);
    setRunningHealth(0);
    setApiError(null);
    setInputText('');
    setPreviewScore(null);
    setInsights([]);
    setInsightsError(null);
    setIsLoadingInsights(false);
    setIsTimerActive(true);
    setIsGameStarted(true);
  };

  const handlePlayAgain = () => {
    setIsGameStarted(false);
    setIterations([]);
    setRunningHealth(0);
    setApiError(null);
    setInputText('');
    setPreviewScore(null);
    setInsights([]);
    setInsightsError(null);
    setIsLoadingInsights(false);
  };

  // Switch seed ideas (kept for compatibility or fallbacks)
  const handleSelectSeed = (index: number) => {
    setCurrentSeedIndex(index);
    setCustomSeedText('');
    setIsChangingSeed(false);
    setIterations([]);
    setRunningHealth(0);
    setApiError(null);
    setTimeLeft(gameDuration);
    setIsTimerActive(true);
  };

  const handleCustomSeedSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customSeedText.trim()) {
      setIsChangingSeed(false);
      setIterations([]);
      setRunningHealth(0);
      setApiError(null);
      setTimeLeft(gameDuration);
      setIsTimerActive(true);
    }
  };

  // Get active seed details
  const getActiveSeedTitle = () => {
    if (customSeedText.trim()) {
      return customSeedText;
    }
    return CURATED_SEEDS[currentSeedIndex].title;
  };

  const getActiveSeedContext = () => {
    if (customSeedText.trim() === "Use AI to improve how teachers give feedback to students") {
      return "How can AI tools help teachers write more helpful, detailed, and personalized feedback for student essays, while saving time? Propose a clear argument or thesis and support it with convincing evidence.";
    }
    if (customSeedText.trim()) {
      return "Your custom essay topic configured by your teacher. State your stance clearly, back it up with sound logical reasons, and support it with persuasive evidence to make your plant bloom!";
    }
    return CURATED_SEEDS[currentSeedIndex].context;
  };

  // Helper to calculate Jaccard similarity between two texts
  const getSimilarity = (s1: string, s2: string): number => {
    const clean = (str: string) => str.toLowerCase().replace(/[^\w\s]/g, ' ').split(/\s+/).filter(Boolean);
    const w1 = new Set(clean(s1));
    const w2 = new Set(clean(s2));
    if (w1.size === 0 || w2.size === 0) return 0;
    
    const intersection = new Set([...w1].filter(x => w2.has(x)));
    const union = new Set([...w1, ...w2]);
    return intersection.size / union.size;
  };

  // Handle submitting an iteration to Gemini API
  const handleIterateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isScoring || cooldownLeft > 0) return;

    const textToEvaluate = inputText.trim();
    const wordCount = textToEvaluate.split(/\s+/).filter(Boolean).length;
    const characterCount = textToEvaluate.length;
    const nextVersion = iterations.length + 1;
    
    setIsScoring(true);
    setApiError(null);

    // Client-side duplicate detection
    const cleanText = (t: string) => t.toLowerCase().trim().replace(/\s+/g, ' ');
    const evaluatedClean = cleanText(textToEvaluate);

    const duplicate = iterations.find(it => {
      const prevClean = cleanText(it.text);
      if (prevClean === evaluatedClean) return true;
      const sim = getSimilarity(it.text, textToEvaluate);
      return sim >= 0.85;
    });

    try {
      let totalScore = 0;
      let novelty = 0;
      let specificity = 0;
      let feasibility = 0;
      let diagnosis = '';

      if (duplicate) {
        // Novelty is automatically 0
        novelty = 0;
        
        // Extract raw scores from duplicate or estimate them
        const dupRawSpec = duplicate.qualityAnalysis.rawSpecificity !== undefined 
          ? duplicate.qualityAnalysis.rawSpecificity 
          : Math.round(duplicate.qualityAnalysis.metrics.depth / 3);
        const dupRawFeas = duplicate.qualityAnalysis.rawFeasibility !== undefined 
          ? duplicate.qualityAnalysis.rawFeasibility 
          : Math.round(duplicate.qualityAnalysis.metrics.clarity / 3);

        // Keep original specificity and feasibility but zero out novelty
        specificity = Math.max(0, dupRawSpec);
        feasibility = Math.max(0, dupRawFeas);
        totalScore = novelty + specificity + feasibility;
        diagnosis = `⚠️ Duplicate Thesis Statement Detected! This iteration is identical or extremely similar to your previous version V${duplicate.version}. Because no new points, details, or logical changes were made, your Originality/Novelty score is set to 0. Try to expand, provide a fresh reason, or use different evidence to make your ecosystem grow!`;
      } else {
        const seedText = `${getActiveSeedTitle()}: ${getActiveSeedContext()}`;
        const historyList = iterations.map(it => it.text).reverse();

        const response = await fetch('/api/score', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            seed: seedText,
            history: historyList,
            new_idea: textToEvaluate
          })
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.error || `HTTP error ${response.status}`);
        }

        const parsed = await response.json();

        novelty = Number(parsed.novelty) || 0;
        specificity = Number(parsed.specificity) || 0;
        feasibility = Number(parsed.feasibility) || 0;
        totalScore = novelty + specificity + feasibility;
        diagnosis = parsed.diagnosis || 'Good iteration! Keep expanding your idea.';
      }

      // Map raw scores (0-33/34) to metrics out of 100
      const depth = Math.min(100, specificity * 3);
      const originality = Math.min(100, novelty * 3);
      const clarity = Math.min(100, feasibility * 3);

      let grade: Iteration['qualityAnalysis']['grade'] = 'Average';
      if (totalScore >= 80) grade = 'Excellent';
      else if (totalScore >= 60) grade = 'Good';
      else if (totalScore >= 40) grade = 'Average';
      else grade = 'Poor';

      const analysis: Iteration['qualityAnalysis'] = {
        score: totalScore,
        grade,
        feedback: diagnosis,
        metrics: {
          depth,
          originality,
          clarity
        },
        rawNovelty: novelty,
        rawSpecificity: specificity,
        rawFeasibility: feasibility
      };

      const newIteration: Iteration = {
        id: Math.random().toString(36).substring(2, 9),
        version: nextVersion,
        timestamp: `${Math.floor((gameDuration - timeLeft) / 60)}m ${(gameDuration - timeLeft) % 60}s`,
        secondsRemaining: timeLeft,
        text: textToEvaluate,
        wordCount,
        characterCount,
        qualityAnalysis: analysis
      };

      setIterations([newIteration, ...iterations]);
      
      // Update running health score to match the quality of the current iteration (0 to 100)
      setRunningHealth(totalScore);

      setInputText('');
      setCooldownLeft(8); // Start 8-second cooldown after submission
    } catch (err: any) {
      console.error('Scoring error:', err);
      setApiError(err.message || 'Unable to connect to the scoring server. Please try again.');
    } finally {
      setIsScoring(false);
    }
  };

  // Delete an iteration from history
  const handleDeleteIteration = (id: string) => {
    setIterations(iterations.filter(item => item.id !== id));
  };

  // Restart session
  const handleRestart = () => {
    const mins = gameDuration / 60;
    if (confirm(`Are you sure you want to reset the current iteration game? This clears all history and restarts the ${mins}-minute timer.`)) {
      setIterations([]);
      setInputText('');
      setPreviewScore(null);
      setRunningHealth(0);
      setApiError(null);
      setTimeLeft(gameDuration);
      setIsTimerActive(true);
      setCooldownLeft(0);
    }
  };

  // Active status calculations based on latest iteration
  const latestIteration = iterations[0];
  const totalScoreVal = iterations.reduce((acc, curr) => acc + curr.qualityAnalysis.score, 0);
  const averageScore = iterations.length > 0 ? Math.round(totalScoreVal / iterations.length) : 0;
  
  const activeScore = previewScore !== null ? previewScore : (iterations.length === 0 ? 0 : runningHealth);

  // Calculate plant health/metrics based on active score
  const getPlantHealth = (score: number) => {
    if (iterations.length === 0 && previewScore === null) {
      return { percent: 0, label: 'Starter Seed (Default)', color: 'text-slate-500', bg: 'bg-emerald-500' };
    }
    if (score >= 81) return { percent: score, label: 'Thriving & Blooming (State 5)', color: 'text-emerald-600', bg: 'bg-emerald-500' };
    if (score >= 61) return { percent: score, label: 'Growing Healthy (State 4)', color: 'text-green-600', bg: 'bg-green-500' };
    if (score >= 41) return { percent: score, label: 'Developing Branches (State 3)', color: 'text-amber-600', bg: 'bg-amber-500' };
    if (score >= 21) return { percent: score, label: 'Fresh Sprout (State 2)', color: 'text-amber-700', bg: 'bg-yellow-500' };
    return { percent: score, label: 'Wilting / Under-nourished (State 1)', color: 'text-rose-600', bg: 'bg-rose-500' };
  };

  const plantHealth = getPlantHealth(activeScore);

  const getPlantStateIndex = (score: number) => {
    if (score <= 20) return 1;
    if (score <= 40) return 2;
    if (score <= 60) return 3;
    if (score <= 80) return 4;
    return 5;
  };

  const isWilted = (previewScore !== null && previewScore < 15) || (previewScore === null && iterations.length > 0 && iterations[0].qualityAnalysis.score < 15);

  if (!isGameStarted) {
    return (
      <div id="setup-container" className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4 sm:p-6 font-sans text-slate-800 antialiased selection:bg-emerald-100 selection:text-emerald-900">
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-xl bg-white border border-slate-200 rounded-3xl shadow-lg overflow-hidden flex flex-col"
        >
          {/* Header Banner */}
          <div className="bg-gradient-to-br from-emerald-600 to-teal-700 px-6 py-8 text-white relative">
            <div className="absolute right-6 top-1/2 -translate-y-1/2 opacity-10">
              <Sprout className="w-32 h-32" />
            </div>
            <div className="flex items-center gap-2.5 mb-2">
              <span className="bg-white/20 text-white font-semibold text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full backdrop-blur-xs">
                Classroom Activity
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-300"></span>
              <span className="text-emerald-100 font-medium text-xs">Middle School Writing Coach</span>
            </div>
            <h2 className="text-2xl font-bold font-display tracking-tight">Teacher Activity Setup</h2>
            <p className="text-emerald-100/90 text-xs mt-1.5 leading-relaxed max-w-md">
              Configure an interactive essay writing challenge for your students. Students will write, evaluate, and iteratively strengthen their thesis statement and reasoning.
            </p>
          </div>

          {/* Form Content */}
          <form onSubmit={handleStartGame} className="p-6 sm:p-8 space-y-6">
            
            {/* Input for the seed idea / essay topic */}
            <div className="space-y-2">
              <label htmlFor="seed-input" className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                1. Essay Prompt / Seed Idea
              </label>
              <p className="text-xs text-slate-500">
                The main question or topic students will iterate on. Keep it focused and debatable.
              </p>
              <textarea
                id="seed-input"
                required
                value={setupSeedIdea}
                onChange={(e) => setSetupSeedIdea(e.target.value)}
                placeholder="Enter the essay prompt or seed idea for students..."
                rows={3}
                className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 font-medium leading-relaxed resize-none shadow-xs"
              />
            </div>

            {/* Dropdown for game duration */}
            <div className="space-y-2">
              <label htmlFor="duration-select" className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                2. Challenge Duration
              </label>
              <p className="text-xs text-slate-500">
                Select how much time students have to polish and perfect their essay claims.
              </p>
              <div className="relative">
                <select
                  id="duration-select"
                  value={gameDuration}
                  onChange={(e) => setGameDuration(Number(e.target.value))}
                  className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 font-medium shadow-xs cursor-pointer appearance-none"
                >
                  <option value={180}>3 Minutes (Fast Brainstorm)</option>
                  <option value={300}>5 Minutes (Recommended Pace)</option>
                  <option value={600}>10 Minutes (Deep Revision)</option>
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                  <Clock className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* Quick Presets / Curated Ideas */}
            <div className="pt-2 border-t border-slate-100">
              <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2.5">
                Quick Essay Topic Presets
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSetupSeedIdea("Use AI to improve how teachers give feedback to students")}
                  className={`text-left p-2.5 rounded-lg border text-xs font-semibold transition-colors truncate ${
                    setupSeedIdea === "Use AI to improve how teachers give feedback to students"
                      ? "border-emerald-500 bg-emerald-50/30 text-emerald-800"
                      : "border-slate-100 bg-slate-50 hover:bg-slate-100 text-slate-700"
                  }`}
                >
                  📝 FeedBack AI (Default)
                </button>
                {CURATED_SEEDS.map((cur) => (
                  <button
                    key={cur.id}
                    type="button"
                    onClick={() => setSetupSeedIdea(cur.title)}
                    className={`text-left p-2.5 rounded-lg border text-xs font-semibold transition-colors truncate ${
                      setupSeedIdea === cur.title
                        ? "border-emerald-500 bg-emerald-50/30 text-emerald-800"
                        : "border-slate-100 bg-slate-50 hover:bg-slate-100 text-slate-700"
                    }`}
                  >
                    💡 {cur.title}
                  </button>
                ))}
              </div>
            </div>

            {/* Start Game Button */}
            <div className="pt-4">
              <button
                type="submit"
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm py-4 rounded-xl transition-all duration-150 flex items-center justify-center gap-2 shadow-md cursor-pointer hover:shadow-lg active:scale-[0.98]"
              >
                Start Writing Challenge
                <ArrowRight className="w-4.5 h-4.5" />
              </button>
            </div>

          </form>
        </motion.div>
      </div>
    );
  }

  if (isGameStarted && timeLeft === 0) {
    const chronologicalIterations = [...iterations].reverse();
    const bestIteration = iterations.length > 0 
      ? [...iterations].reduce((best, curr) => curr.qualityAnalysis.score > best.qualityAnalysis.score ? curr : best, iterations[0])
      : null;

    const finalScore = runningHealth;
    const stateIdx = getPlantStateIndex(finalScore);
    let verdictLine = "";
    if (stateIdx <= 2) {
      verdictLine = "The seed was planted. Keep iterating.";
    } else if (stateIdx === 3) {
      verdictLine = "Good growth. Your specificity is improving.";
    } else if (stateIdx === 4) {
      verdictLine = "Strong tree. You understand the loop.";
    } else {
      verdictLine = "Full bloom. You've mastered the brainstorm-iterate loop.";
    }

    return (
      <div id="debrief-container" className="min-h-screen bg-slate-50 font-sans text-slate-800 antialiased selection:bg-emerald-100 selection:text-emerald-900 py-10 animate-fade-in overflow-x-hidden w-full max-w-full">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          
          {/* Header & Large Centered SVG */}
          <div className="flex flex-col items-center justify-center text-center py-6">
            <div className="relative w-64 h-64 bg-emerald-50/50 rounded-full border border-emerald-100 flex items-center justify-center p-6 shadow-inner mb-4">
              <div className="absolute inset-0 rounded-full bg-emerald-100/10 animate-pulse" />
              <div className="w-56 h-56 relative z-10">
                {updatePlant(runningHealth, isWilted)}
              </div>
            </div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-600 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-200 mb-2">
              Writing Challenge Completed
            </span>
            <h1 className="text-3xl font-black font-display tracking-tight text-slate-900">
              Iteration Debrief
            </h1>
            <p className="text-slate-500 text-sm mt-1.5 max-w-xl leading-relaxed">
              Fantastic work completing the thesis statement exercise! Here is a full chronological analysis of your refinement journey for:
              <span className="block font-bold text-slate-800 mt-1 italic">"{customSeedText || setupSeedIdea}"</span>
            </p>
          </div>

          {/* Performance Summary Grid */}
          <section className="mt-6 bg-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl">
            <h2 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 mb-4">
              Performance Metrics Summary
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-b border-slate-800 pb-6 mb-6">
              {/* Final Score */}
              <div className="bg-slate-800/40 rounded-2xl p-4.5 border border-slate-800">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1">
                  Final Ecosystem Health
                </span>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-black font-mono text-emerald-400">{runningHealth}</span>
                  <span className="text-slate-500 font-mono text-xs">/ 100</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                  Your final iteration's score. Higher scores nurture a larger, healthier plant.
                </p>
              </div>

              {/* Best Iteration */}
              <div className="bg-slate-800/40 rounded-2xl p-4.5 border border-slate-800">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1">
                  Peak Refinement
                </span>
                {bestIteration ? (
                  <div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-black font-mono text-indigo-400">{bestIteration.qualityAnalysis.score}</span>
                      <span className="text-slate-500 font-mono text-xs">/ 100</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                      Achieved on <span className="text-indigo-300 font-extrabold">Version {bestIteration.version}</span>. This statement demonstrated your peak argument quality.
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 font-medium">No iterations submitted.</p>
                )}
              </div>

              {/* Iteration Count */}
              <div className="bg-slate-800/40 rounded-2xl p-4.5 border border-slate-800">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1">
                  Attempts Submitted
                </span>
                <div className="text-4xl font-black font-mono text-sky-400">
                  {iterations.length}
                </div>
                <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                  The number of times you refined your statement based on direct writing suggestions.
                </p>
              </div>
            </div>

            {/* Verdict */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-emerald-950/20 border border-emerald-900/40 rounded-2xl">
              <div>
                <span className="text-[9px] font-extrabold uppercase tracking-widest text-emerald-400 block mb-0.5">
                  Writing Coach Verdict
                </span>
                <p className="text-sm font-bold text-slate-100 leading-snug">
                  {verdictLine}
                </p>
              </div>
              <div className="bg-emerald-500/10 text-emerald-300 font-semibold text-xs px-3.5 py-1.5 rounded-full border border-emerald-500/20 shrink-0">
                Reached: {plantHealth.label}
              </div>
            </div>
          </section>

          {/* Your Iteration Journey Section */}
          <section className="mt-12">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2.5 bg-slate-100 border border-slate-200 text-slate-800 rounded-xl shadow-3xs">
                <History className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold font-display tracking-tight text-slate-900">
                  Your Iteration Journey
                </h2>
                <p className="text-xs text-slate-500">
                  Chronological progression of your thesis statement revisions
                </p>
              </div>
            </div>

            {chronologicalIterations.length === 0 ? (
              <div className="text-center p-10 bg-white border border-slate-200 rounded-2xl shadow-3xs">
                <p className="text-sm text-slate-500 font-medium">No iterations were submitted during this session.</p>
              </div>
            ) : (
              <div className="relative border-l-2 border-slate-200 ml-4 pl-8 space-y-8 my-6">
                {chronologicalIterations.map((item, idx) => {
                  const prevItem = idx > 0 ? chronologicalIterations[idx - 1] : null;
                  const currentScore = item.qualityAnalysis.score;
                  const prevScore = prevItem ? prevItem.qualityAnalysis.score : null;
                  const scoreDiff = prevScore !== null ? currentScore - prevScore : null;

                  let trendBadge = null;
                  let nodeColor = "bg-slate-400 border-slate-200";

                  if (idx === 0) {
                    trendBadge = (
                      <span className="text-[10px] font-bold uppercase bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full border border-slate-200 shadow-3xs">
                        First Draft
                      </span>
                    );
                    nodeColor = "bg-blue-500 border-blue-200 ring-blue-100";
                  } else if (scoreDiff !== null) {
                    if (scoreDiff > 0) {
                      trendBadge = (
                        <span className="text-[10px] font-bold uppercase bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1 shadow-3xs">
                          <TrendingUp className="w-3 h-3" /> +{scoreDiff} Points
                        </span>
                      );
                      nodeColor = "bg-emerald-500 border-emerald-200 ring-emerald-100";
                    } else if (scoreDiff < 0) {
                      trendBadge = (
                        <span className="text-[10px] font-bold uppercase bg-rose-50 text-rose-700 px-2.5 py-0.5 rounded-full border border-rose-200 flex items-center gap-1 shadow-3xs">
                          <TrendingDown className="w-3 h-3" /> {scoreDiff} Points
                        </span>
                      );
                      nodeColor = "bg-rose-500 border-rose-200 ring-rose-100";
                    } else {
                      trendBadge = (
                        <span className="text-[10px] font-bold uppercase bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full border border-slate-200 shadow-3xs">
                          No Score Change
                        </span>
                      );
                      nodeColor = "bg-slate-400 border-slate-200 ring-slate-100";
                    }
                  }

                  const rawNovelty = item.qualityAnalysis.rawNovelty ?? Math.round(item.qualityAnalysis.metrics.originality / 3);
                  const rawSpecificity = item.qualityAnalysis.rawSpecificity ?? Math.round(item.qualityAnalysis.metrics.depth / 3);
                  const rawFeasibility = item.qualityAnalysis.rawFeasibility ?? Math.round(item.qualityAnalysis.metrics.clarity / 3);

                  return (
                    <div key={item.id} className="relative group">
                      {/* Node Version Badge */}
                      <div className={`absolute -left-[43px] top-1.5 w-6 h-6 rounded-full border-4 ${nodeColor} flex items-center justify-center text-white ring-4 ring-white shadow-xs z-10 transition-transform group-hover:scale-110`}>
                        <span className="text-[9px] font-bold">V{item.version}</span>
                      </div>

                      {/* Journey Card */}
                      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs transition-all hover:shadow-md hover:border-slate-300 overflow-hidden">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 mb-4">
                          <div className="flex items-center gap-2">
                            <h3 className="font-bold text-sm text-slate-800">Version {item.version}</h3>
                            <span className="text-xs text-slate-400 font-mono">{item.timestamp}</span>
                          </div>
                          {trendBadge}
                        </div>

                        <div className="mb-4">
                          <p className="text-slate-700 text-sm font-medium italic bg-slate-50 border-l-4 border-slate-400 rounded-r-lg p-3 leading-relaxed">
                            "{item.text}"
                          </p>
                        </div>

                        {/* Detailed Scores Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 bg-slate-50/50 p-3.5 rounded-xl border border-slate-100">
                          <div>
                            <div className="flex justify-between items-center text-[11px] font-semibold mb-1">
                              <span className="text-slate-500">Novelty</span>
                              <span className="text-slate-800 font-mono font-bold">{rawNovelty}/33</span>
                            </div>
                            <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                              <div 
                                className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                                style={{ width: `${(rawNovelty / 33) * 100}%` }}
                              />
                            </div>
                          </div>

                          <div>
                            <div className="flex justify-between items-center text-[11px] font-semibold mb-1">
                              <span className="text-slate-500">Specificity</span>
                              <span className="text-slate-800 font-mono font-bold">{rawSpecificity}/33</span>
                            </div>
                            <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                              <div 
                                className="bg-sky-500 h-full rounded-full transition-all duration-500"
                                style={{ width: `${(rawSpecificity / 33) * 100}%` }}
                              />
                            </div>
                          </div>

                          <div>
                            <div className="flex justify-between items-center text-[11px] font-semibold mb-1">
                              <span className="text-slate-500">Feasibility</span>
                              <span className="text-slate-800 font-mono font-bold">{rawFeasibility}/34</span>
                            </div>
                            <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                              <div 
                                className="bg-teal-500 h-full rounded-full transition-all duration-500"
                                style={{ width: `${(rawFeasibility / 34) * 100}%` }}
                              />
                            </div>
                          </div>
                        </div>

                        {/* Diagnosis */}
                        <div className="bg-amber-50/30 border border-amber-100 rounded-xl p-3.5 flex gap-3">
                          <div className="p-1.5 bg-amber-100 rounded-lg text-amber-700 h-fit shrink-0">
                            <Sparkles className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <h4 className="text-[10px] font-bold uppercase tracking-wider text-amber-800 mb-0.5">Coach Diagnosis</h4>
                            <p className="text-xs text-slate-700 leading-relaxed font-medium">
                              {item.qualityAnalysis.feedback}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* AI Coach Insight Cards */}
          {iterations.length > 0 && (
            <section className="mt-12 bg-slate-100 border border-slate-200 rounded-3xl p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2.5 bg-indigo-600 text-white rounded-xl shadow-xs">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold font-display tracking-tight text-slate-900">
                    AI Writing Coach Insights
                  </h2>
                  <p className="text-xs text-slate-500">
                    Personalized strategic analysis based on your full journey of refinements
                  </p>
                </div>
              </div>

              {isLoadingInsights ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[1, 2, 3].map(n => (
                    <div key={n} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 shadow-3xs animate-pulse">
                      <div className="h-4 bg-slate-200 rounded-full w-2/3" />
                      <div className="space-y-2">
                        <div className="h-3 bg-slate-100 rounded-full w-full" />
                        <div className="h-3 bg-slate-100 rounded-full w-5/6" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : insightsError ? (
                <div className="bg-rose-50 border border-rose-100 rounded-2xl p-6 text-center space-y-3">
                  <p className="text-sm text-rose-700 font-semibold">{insightsError}</p>
                  <button 
                    onClick={() => {
                      setInsightsError(null);
                      setIsLoadingInsights(true);
                      fetch('/api/insights', {
                        method: 'POST',
                        headers: {
                          'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                          history: [...iterations].reverse()
                        })
                      })
                      .then(res => {
                        if (!res.ok) throw new Error("Failed to load insights");
                        return res.json();
                      })
                      .then(data => {
                        setInsights(data);
                        setIsLoadingInsights(false);
                      })
                      .catch(err => {
                        console.error(err);
                        setInsightsError("Could not retrieve AI coach insights. Please try again.");
                        setIsLoadingInsights(false);
                      });
                    }}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg cursor-pointer inline-flex items-center gap-2.5 transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Retry Generating Insights
                  </button>
                </div>
              ) : insights.length === 3 ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Card 1: Accomplishments */}
                  <div className="bg-white border border-emerald-100 hover:border-emerald-200 rounded-2xl p-5 shadow-xs transition-colors flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100 mb-3.5 inline-block">
                        Key Strength
                      </span>
                      <h3 className="font-bold text-slate-900 leading-tight mb-2 text-base">
                        {insights[0].title}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {insights[0].body}
                      </p>
                    </div>
                  </div>

                  {/* Card 2: Growth Obstacles */}
                  <div className="bg-white border border-amber-100 hover:border-amber-200 rounded-2xl p-5 shadow-xs transition-colors flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-100 mb-3.5 inline-block">
                        Pattern to Break
                      </span>
                      <h3 className="font-bold text-slate-900 leading-tight mb-2 text-base">
                        {insights[1].title}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {insights[1].body}
                      </p>
                    </div>
                  </div>

                  {/* Card 3: Next Experiment */}
                  <div className="bg-white border border-sky-100 hover:border-sky-200 rounded-2xl p-5 shadow-xs transition-colors flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-sky-600 bg-sky-50 px-2.5 py-1 rounded-full border border-sky-100 mb-3.5 inline-block">
                        Concrete Try Next
                      </span>
                      <h3 className="font-bold text-slate-900 leading-tight mb-2 text-base">
                        {insights[2].title}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {insights[2].body}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center p-6 bg-white border border-slate-200 rounded-2xl shadow-3xs">
                  <p className="text-xs text-slate-500 font-medium">No iterations to analyze for writing insights. Write more and try again next time!</p>
                </div>
              )}
            </section>
          )}

          {/* Play Again Footer controls */}
          <div className="flex justify-center mt-12 mb-6">
            <button
              onClick={handlePlayAgain}
              className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm px-8 py-4 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer active:scale-[0.98]"
            >
              <RotateCcw className="w-4 h-4" />
              Play Again & Setup New Challenge
            </button>
          </div>

        </div>
      </div>
    );
  }

  return (
    <div id="game-container" className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800 antialiased selection:bg-emerald-100 selection:text-emerald-900">
      
      {/* TOP HEADER BAR */}
      <header id="game-header" className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs px-4 py-3 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          
          {/* Logo & Game Title */}
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-50 rounded-xl border border-emerald-100 text-emerald-600">
              <Sprout className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold font-display tracking-tight text-slate-900 flex items-center gap-1.5">
                Idea Ecosystem
                <span className="text-xs font-semibold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full">Essay Argument Sandbox</span>
              </h1>
              <p className="text-xs text-slate-500 font-medium">Grow your plant by writing stronger essay claims, arguments, and evidence!</p>
            </div>
          </div>

          {/* Seed Idea Pill / Static Display */}
          <div className="flex items-center gap-2 max-w-full md:max-w-md lg:max-w-lg">
            <div className="flex items-center gap-2 bg-slate-100 border border-slate-200 rounded-full px-4 py-1.5 text-xs font-medium truncate shrink shadow-3xs" title={getActiveSeedTitle()}>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">Challenge Topic:</span>
              <span className="text-slate-900 font-extrabold truncate max-w-[180px] sm:max-w-xs md:max-w-md">{getActiveSeedTitle()}</span>
            </div>
          </div>

          {/* Countdown Timer */}
          <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border font-mono font-medium text-sm transition-all duration-300 ${
              timeLeft === 0
                ? 'bg-rose-100 border-rose-300 text-rose-800 font-extrabold scale-105 shadow-sm'
                : timeLeft < 60 
                  ? 'bg-rose-50 border-rose-200 text-rose-700 animate-pulse' 
                  : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}>
              <Clock className="w-4 h-4 text-slate-400" />
              <span>{timeLeft === 0 ? "00:00 (Done)" : formatTime(timeLeft)}</span>
            </div>

            <div className="flex items-center gap-1">
              {timeLeft > 0 ? (
                <>
                  <button 
                    onClick={() => setIsTimerActive(!isTimerActive)}
                    className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 hover:text-slate-900 transition-colors"
                    title={isTimerActive ? "Pause Timer" : "Start Timer"}
                  >
                    {isTimerActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>
                  <button 
                    onClick={handleRestart}
                    className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 hover:text-slate-900 transition-colors"
                    title="Restart Session"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <span className="text-[10px] font-mono bg-rose-50 border border-rose-200 text-rose-700 px-2 py-1 rounded-md font-bold uppercase tracking-wider">
                  Locked
                </span>
              )}
            </div>
          </div>

        </div>
      </header>

      {/* SEED IDEA SELECTOR / EDIT MODAL (Dropdown Accordion) */}
      <AnimatePresence>
        {isChangingSeed && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-white border-b border-slate-200 overflow-hidden"
          >
            <div className="max-w-7xl mx-auto px-4 py-5 sm:px-6">
              <h3 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4 text-amber-500" />
                Select a Challenge Seed or enter your own:
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                {CURATED_SEEDS.map((seed, idx) => (
                  <button
                    key={seed.id}
                    onClick={() => handleSelectSeed(idx)}
                    className={`text-left p-3.5 rounded-xl border transition-all duration-150 ${
                      currentSeedIndex === idx && !customSeedText
                        ? 'border-emerald-500 bg-emerald-50/50 hover:bg-emerald-50' 
                        : 'border-slate-200 bg-slate-50/50 hover:bg-slate-50'
                    }`}
                  >
                    <div className="font-bold text-slate-900 text-sm mb-1">{seed.title}</div>
                    <div className="text-xs text-slate-500 line-clamp-2">{seed.context}</div>
                  </button>
                ))}
              </div>

              <form onSubmit={handleCustomSeedSubmit} className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="Or type a custom seed idea here (e.g. Biodegradable coffee cups)..."
                  value={customSeedText}
                  onChange={(e) => setCustomSeedText(e.target.value)}
                  className="flex-1 px-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />
                <button 
                  type="submit"
                  className="px-4 py-2 bg-slate-900 text-white font-medium text-sm rounded-lg hover:bg-slate-800 transition-colors"
                >
                  Plant Custom Seed
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MAIN GAMEPLAY SPLIT AREA */}
      <main id="game-main" className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* LEFT PANEL: PLANT DISPLAY AREA (60% width) */}
        <section id="plant-display-area" className="lg:col-span-7 flex flex-col gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 flex-1 flex flex-col justify-between shadow-xs relative">
            
            {/* Time's up! Banner */}
            {timeLeft === 0 && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 bg-rose-50 border border-rose-200 rounded-xl p-3.5 flex items-center justify-between gap-3 shadow-xs"
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-rose-500 rounded-lg text-white">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-extrabold text-rose-800 uppercase tracking-wider">Time's Up! Activity Completed</h4>
                    <p className="text-[11px] text-rose-600 font-semibold leading-relaxed">Your argument input is now locked. Your final ecosystem health score is ready!</p>
                  </div>
                </div>
                <span className="text-[10px] font-bold bg-rose-100 text-rose-700 px-2.5 py-1 rounded-full border border-rose-200 uppercase tracking-wider shrink-0">
                  Locked
                </span>
              </motion.div>
            )}

            {/* Seed context banner */}
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Your Challenge Mission</div>
              <div className="text-sm font-semibold text-slate-800 mb-1">{getActiveSeedTitle()}</div>
              <p className="text-xs text-slate-500 leading-relaxed">{getActiveSeedContext()}</p>
            </div>

            {/* Plant Visualization Workspace */}
            <div className="flex-1 my-5 border border-slate-200 rounded-2xl flex flex-col items-center justify-between p-6 bg-slate-50/50 text-center min-h-[380px] relative overflow-hidden shadow-inner">
              
              {/* Top Health Bar */}
              <div className="w-full max-w-md mb-4 shrink-0">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Ecosystem Health Bar</span>
                  <span className={`text-xs font-bold font-mono ${plantHealth.color}`}>{activeScore} / 100</span>
                </div>
                <div className="w-full bg-slate-200/60 rounded-full h-2.5 overflow-hidden relative border border-slate-100">
                  <div 
                    className={`h-full transition-all duration-700 rounded-full ${plantHealth.bg}`} 
                    style={{ width: `${activeScore}%` }}
                  ></div>
                </div>
                <div className="text-[10px] text-slate-500 mt-1 font-medium">
                  Ecosystem Status: <span className="font-semibold">{plantHealth.label}</span>
                </div>
              </div>

              {/* Plant Visual Container */}
              <div className="w-56 h-56 flex items-center justify-center relative my-2">
                {/* Embedded SVG Plant via updatePlant with scale-up pulse on state change */}
                <motion.div 
                  key={getPlantStateIndex(activeScore)}
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 0.4, ease: "easeInOut" }}
                  className="w-full h-full flex items-center justify-center transform hover:scale-[1.02] transition-transform duration-300"
                >
                  {updatePlant(activeScore, isWilted)}
                </motion.div>
                
                {/* Version badge */}
                {iterations.length > 0 && previewScore === null && (
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-2 right-2 px-2.5 py-1 bg-slate-900 text-white rounded-full text-[10px] font-bold font-mono tracking-wider shadow-sm"
                  >
                    V{iterations.length}
                  </motion.div>
                )}
              </div>

              {/* Dynamic Score Display below the plant */}
              <div className="mt-2 text-center shrink-0">
                <div className="text-3xl font-black font-mono tracking-tight text-slate-800">
                  {activeScore}<span className="text-sm font-medium text-slate-400">/100</span>
                </div>
                <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mt-0.5">
                  Current Health Score
                </div>
              </div>

              {/* Interactive State testing / preview buttons */}
              <div className="w-full max-w-md mt-5 pt-3 border-t border-slate-200">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Test visual states (Score simulator):
                </div>
                <div className="flex flex-wrap justify-center items-center gap-1.5">
                  {[0, 25, 50, 75, 95].map((scoreValue) => {
                    // Match score state
                    let stateName = 'State 1';
                    if (scoreValue === 25) stateName = 'State 2';
                    if (scoreValue === 50) stateName = 'State 3';
                    if (scoreValue === 75) stateName = 'State 4';
                    if (scoreValue === 95) stateName = 'State 5';

                    return (
                      <button
                        key={scoreValue}
                        onClick={() => setPreviewScore(scoreValue)}
                        className={`px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold rounded-lg border transition-all duration-150 cursor-pointer ${
                          previewScore === scoreValue
                            ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                            : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                        }`}
                        title={`Preview score ${scoreValue}`}
                      >
                        {scoreValue}% ({stateName})
                      </button>
                    );
                  })}
                  
                  {previewScore !== null && (
                    <button
                      onClick={() => setPreviewScore(null)}
                      className="px-2 py-0.5 text-[10px] sm:text-[11px] font-bold rounded-lg border border-dashed border-emerald-500 bg-emerald-50 text-emerald-700 hover:bg-emerald-100/70 transition-all cursor-pointer"
                    >
                      🎮 Return to Game Live
                    </button>
                  )}
                </div>
              </div>

            </div>

            {/* Quick Tutorial Help Panel */}
            <div className="border-t border-slate-100 pt-4 flex gap-3 text-xs text-slate-500 leading-relaxed items-start">
              <HelpCircle className="w-4.5 h-4.5 text-slate-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-slate-800">How to Play:</span> Pick an essay prompt, then write your initial thesis or argument. Submit improvements in the input box to add more logic, specific reasons, and clear evidence. Revisions with strong reasoning make your plant grow and bloom! Weak or repetitive sentences cause it to wilt.
              </div>
            </div>

          </div>
        </section>

        {/* RIGHT PANEL: ITERATION HISTORY PANEL (40% width) */}
        <section id="iteration-history-panel" className="lg:col-span-5 flex flex-col gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 flex-1 flex flex-col shadow-xs min-h-[400px]">
            
            {/* Header with count */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4 shrink-0">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <History className="w-4 h-4 text-slate-400" />
                Iteration History
                <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-full text-xs font-semibold">
                  {iterations.length}
                </span>
              </h2>
              {iterations.length > 0 && (
                <span className="text-[10px] font-medium text-slate-400 flex items-center gap-1 uppercase tracking-wider">
                  <Award className="w-3.5 h-3.5 text-amber-500" />
                  Grade-weighted growth
                </span>
              )}
            </div>

            {/* Iterations Feed */}
            <div className={`flex-1 overflow-y-auto pr-1 space-y-4 ${
              iterations.length > 5 ? 'max-h-[500px] lg:max-h-[550px]' : ''
            }`}>
              <AnimatePresence initial={false}>
                {iterations.length === 0 ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-400 my-auto"
                  >
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-full mb-3">
                      <Sparkles className="w-6 h-6 text-slate-300 animate-pulse" />
                    </div>
                    <p className="text-sm font-semibold text-slate-600 mb-1">No iterations yet</p>
                    <p className="text-xs max-w-[240px] leading-relaxed">
                      Type your first improvement idea in the box below to start growing your plant!
                    </p>
                  </motion.div>
                ) : (
                  iterations.map((item, index) => {
                    const isLatest = index === 0;
                    const score = item.qualityAnalysis.score;
                    
                    // Left border color-coding: red if total < 40, amber if 40–69, green if 70+
                    let leftBorderClass = 'border-l-4 border-l-rose-500';
                    if (score >= 70) {
                      leftBorderClass = 'border-l-4 border-l-emerald-500';
                    } else if (score >= 40) {
                      leftBorderClass = 'border-l-4 border-l-amber-500';
                    }

                    // Retrieve or estimate individual dimension raw scores out of 33
                    const noveltyVal = item.qualityAnalysis.rawNovelty !== undefined 
                      ? item.qualityAnalysis.rawNovelty 
                      : Math.round(item.qualityAnalysis.metrics.originality / 3);
                    const specificityVal = item.qualityAnalysis.rawSpecificity !== undefined 
                      ? item.qualityAnalysis.rawSpecificity 
                      : Math.round(item.qualityAnalysis.metrics.depth / 3);
                    const feasibilityVal = item.qualityAnalysis.rawFeasibility !== undefined 
                      ? item.qualityAnalysis.rawFeasibility 
                      : Math.round(item.qualityAnalysis.metrics.clarity / 3);

                    return (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 15, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className={`p-4 rounded-xl border border-slate-100 bg-white hover:border-slate-200 shadow-xs transition-all relative flex flex-col ${leftBorderClass} ${
                          isLatest ? 'shadow-sm ring-1 ring-slate-900/5' : ''
                        }`}
                      >
                        {/* Entry Header Info */}
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-1.5">
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                              isLatest ? 'bg-slate-900 text-white' : 'bg-slate-200 text-slate-700'
                            }`}>
                              V{item.version}
                            </span>
                            <span className="text-[10px] font-semibold text-slate-400 font-mono">
                              at {item.timestamp}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-800">
                              Total: {score}/100
                            </span>
                            <button
                              onClick={() => handleDeleteIteration(item.id)}
                              className="p-1 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-md transition-colors"
                              title="Delete iteration"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Iteration text body (truncated to 2 lines) */}
                        <p 
                          className="text-xs text-slate-700 leading-relaxed font-medium mb-2.5"
                          style={{
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                          }}
                          title={item.text}
                        >
                          {item.text}
                        </p>

                        {/* Three small badges */}
                        <div className="flex flex-wrap gap-1.5 mb-2.5">
                          <span className="text-[10px] font-semibold bg-sky-50 text-sky-700 border border-sky-100 px-2 py-0.5 rounded-md">
                            Novelty {noveltyVal}/33
                          </span>
                          <span className="text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100 px-2 py-0.5 rounded-md">
                            Specificity {specificityVal}/33
                          </span>
                          <span className="text-[10px] font-semibold bg-violet-50 text-violet-700 border border-violet-100 px-2 py-0.5 rounded-md">
                            Feasibility {feasibilityVal}/33
                          </span>
                        </div>

                        {/* Gemini diagnosis sentence in muted text below */}
                        <p className="text-[11px] text-slate-500 font-medium bg-slate-50/80 border border-slate-100 rounded-lg p-2.5 flex items-start gap-2">
                          <Sparkles className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                          <span>
                            {item.qualityAnalysis.feedback}
                          </span>
                        </p>

                      </motion.div>
                    );
                  })
                )}
              </AnimatePresence>
            </div>

          </div>
        </section>

      </main>

      {/* ROTATING EDUCATIONAL TIP AND SUGGESTION BOX */}
      <div className="max-w-7xl w-full mx-auto px-4 md:px-6 mb-2 shrink-0">
        <div className="bg-emerald-50/40 border border-emerald-100/40 rounded-xl p-3 flex items-center justify-between">
          <p className="text-xs text-slate-600 transition-all duration-500">
            {tips[currentTipIndex]}
          </p>
          <span className="text-[9px] font-mono font-semibold text-emerald-600 bg-emerald-100/50 px-2 py-0.5 rounded-full">
            Active Prompting Help
          </span>
        </div>
      </div>

      {/* STICKY BOTTOM INPUT BAR */}
      <footer id="game-footer" className="sticky bottom-0 z-40 bg-white border-t border-slate-200 px-4 py-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          {timeLeft === 0 ? (
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-5 bg-slate-900 text-white rounded-2xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-5 border border-slate-800"
            >
              <div className="flex items-start gap-4">
                <div className="p-3 bg-rose-600 rounded-xl text-white shrink-0">
                  <Clock className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-widest text-rose-400 bg-rose-950/50 px-2.5 py-0.5 rounded-full border border-rose-900/40">
                      Time's Up!
                    </span>
                    <span className="text-xs text-slate-400 font-medium">Session Completed</span>
                  </div>
                  <h3 className="text-lg font-bold font-display mt-1 text-white">
                    {getFinalFeedbackMessage(activeScore).title}
                  </h3>
                  <p className="text-xs text-slate-300 mt-1.5 max-w-xl leading-relaxed">
                    {getFinalFeedbackMessage(activeScore).message}
                  </p>
                </div>
              </div>

              {/* Score Recap Bubble & Controls */}
              <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto shrink-0 pt-3 md:pt-0 border-t border-slate-800 md:border-t-0">
                <div className="text-center bg-slate-800/80 border border-slate-700/50 rounded-xl px-5 py-3 shrink-0 w-full sm:w-auto">
                  <div className="text-3xl font-black font-mono text-emerald-400">
                    {activeScore}<span className="text-xs text-slate-500">/100</span>
                  </div>
                  <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                    Final Ecosystem Score
                  </div>
                </div>

                <div className="flex gap-2 w-full sm:w-auto">
                  <button
                    onClick={() => {
                      setIsGameStarted(false);
                      setIterations([]);
                      setInputText('');
                      setPreviewScore(null);
                      setRunningHealth(0);
                      setApiError(null);
                    }}
                    className="flex-1 sm:flex-none bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4.5 py-3 rounded-xl transition-colors shrink-0 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Teacher Setup
                  </button>
                  <button
                    onClick={() => {
                      setTimeLeft(gameDuration);
                      setIsTimerActive(true);
                      setIterations([]);
                      setInputText('');
                      setPreviewScore(null);
                      setRunningHealth(0);
                      setApiError(null);
                    }}
                    className="flex-1 sm:flex-none bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs px-4.5 py-3 rounded-xl border border-slate-700 transition-colors shrink-0 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    Restart Session
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <>
              {/* API Error banner */}
              {apiError && (
                <div className="mb-3 px-4 py-2.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-medium flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>{apiError}</span>
                </div>
              )}
              {isScoring && (
                <div className="mb-3 px-4 py-2.5 bg-emerald-50 border border-emerald-100 rounded-xl text-xs text-emerald-700 font-medium flex items-center gap-2 animate-pulse">
                  <span className="w-4 h-4 border-2 border-emerald-600/30 border-t-emerald-600 rounded-full animate-spin"></span>
                  <span>Scoring your thesis... Assessing evidence, reasoning, and voice...</span>
                </div>
              )}
              <form onSubmit={handleIterateSubmit} className="flex flex-col sm:flex-row gap-3 items-end">
                
                {/* Input textarea box */}
                <div className="flex-1 w-full relative">
                  <textarea
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder={cooldownLeft > 0 ? `Please wait ${cooldownLeft} seconds before iterating...` : "Write your thesis statement or improve your essay argument here. Add specific reasons, facts, or convincing explanations..."}
                    rows={2}
                    disabled={isScoring || timeLeft === 0 || cooldownLeft > 0}
                    className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 disabled:opacity-50 disabled:bg-slate-50 resize-none pr-16"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleIterateSubmit(e);
                      }
                    }}
                  />
                  <div className="absolute right-3 bottom-3 text-[10px] font-mono text-slate-400 bg-white/80 px-1.5 py-0.5 rounded border border-slate-100 pointer-events-none">
                    {inputText.trim().split(/\s+/).filter(Boolean).length} words
                  </div>
                </div>

                {/* Iterate submit button */}
                <button
                  type="submit"
                  disabled={isScoring || !inputText.trim() || timeLeft === 0 || cooldownLeft > 0}
                  className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 text-white disabled:text-slate-400 font-bold text-sm px-6 py-3.5 rounded-xl transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed shrink-0"
                >
                  {isScoring ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                      Scoring...
                    </>
                  ) : cooldownLeft > 0 ? (
                    <>
                      <Clock className="w-4 h-4 animate-pulse" />
                      Next iteration in {cooldownLeft}s...
                    </>
                  ) : (
                    <>
                      Iterate Idea
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

              </form>
            </>
          )}
        </div>
      </footer>

    </div>
  );
}

