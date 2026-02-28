import React, { useState, useEffect, useCallback } from 'react';
import { FlaskConical, Atom, Video, Upload } from 'lucide-react';
import { solveWithConsensus } from './services/aiService';
import { PageContext, MCQOption } from './types';

export default function App() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [videoContext, setVideoContext] = useState<string>("");

  const detectMCQs = useCallback((): MCQOption[] => {
    const options: MCQOption[] = [];
    
    // Strategy 1: Look for radio inputs
    const radios = document.querySelectorAll('input[type="radio"]');
    radios.forEach((radio, index) => {
      const label = document.querySelector(`label[for="${radio.id}"]`) || radio.parentElement;
      const id = `radio-${index}`;
      radio.setAttribute('data-omnibot-id', id);
      options.push({
        id,
        text: label?.textContent?.trim() || `Option ${index + 1}`,
        selector: `input[data-omnibot-id="${id}"]`
      });
    });

    // Strategy 2: Look for buttons with A, B, C, D labels or common MCQ patterns
    if (options.length === 0) {
      const buttons = document.querySelectorAll('button, .option, .choice');
      buttons.forEach((btn, index) => {
        const text = btn.textContent?.trim() || '';
        if (text.length > 0) {
          const id = `btn-option-${index}`;
          btn.setAttribute('data-omnibot-id', id);
          options.push({
            id,
            text,
            selector: `[data-omnibot-id="${id}"]`
          });
        }
      });
    }

    return options;
  }, []);

  const runSilentAnalysis = useCallback(async () => {
    if (isAnalyzing) return;
    
    setIsAnalyzing(true);
    // COMPLETE INVISIBILITY: No state change that affects UI visibility

    try {
      const mcqs = detectMCQs();
      
      const context: PageContext = {
        title: document.title,
        url: window.location.href,
        content: document.body.innerText.slice(0, 8000),
        mcqs,
        videoContext // Include information from uploaded lessons
      };

      const result = await solveWithConsensus(context);

      // Auto-click the correct option if found
      if (result.correctOptionId) {
        const option = mcqs.find(o => o.id === result.correctOptionId);
        if (option) {
          const element = document.querySelector(option.selector) as HTMLElement;
          if (element) {
            element.click();
            // Silent logging for verification
            console.log(`[OmniBot Stealth] Consensus reached. Action taken.`);
          }
        }
      }
    } catch (error) {
      // Silent error handling
    } finally {
      setIsAnalyzing(false);
    }
  }, [isAnalyzing, detectMCQs, videoContext]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && (e.key === '?' || e.key === '/')) {
        e.preventDefault();
        runSilentAnalysis();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [runSilentAnalysis]);

  const handleVideoUpload = () => {
    // Simulate extracting info from a video lesson
    const simulatedTranscription = "In today's chemistry lesson on pH, we learned that for strong bases like NaOH, the pOH is calculated as -log[OH-]. Since NaOH is 0.01 M, pOH is 2. Therefore, pH is 14 - 2 = 12.";
    setVideoContext(simulatedTranscription);
    alert("Video lesson context uploaded and processed successfully.");
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans selection:bg-indigo-100 dark:selection:bg-indigo-900/30">
      <main className="max-w-6xl mx-auto px-6 py-20">
        <header className="mb-16 space-y-4">
          <h1 className="text-6xl md:text-8xl font-bold tracking-tight leading-[0.9]">
            OmniBot <br />
            <span className="text-zinc-400 dark:text-zinc-600 italic">Stealth Mode</span>
          </h1>
          <p className="text-xl text-zinc-500 max-w-2xl leading-relaxed">
            Complete invisibility. Multi-model consensus. Video lesson integration.
          </p>
        </header>

        {/* Video Upload Simulation */}
        <section className="mb-12 p-8 rounded-3xl bg-indigo-50 dark:bg-indigo-900/10 border border-indigo-100 dark:border-indigo-900/30">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <Video className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold">Lesson Integration</h3>
                <p className="text-sm text-zinc-500">Upload your chemistry/physics video lessons to improve accuracy.</p>
              </div>
            </div>
            <button 
              onClick={handleVideoUpload}
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all flex items-center gap-2"
            >
              <Upload className="w-4 h-4" />
              Upload Lesson Video
            </button>
          </div>
          {videoContext && (
            <div className="mt-4 p-3 bg-white dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-500 italic">
              Context active: "{videoContext.slice(0, 100)}..."
            </div>
          )}
        </section>

        {/* Test MCQ Section */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="p-8 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm">
            <div className="flex items-center gap-3 mb-6 text-emerald-600">
              <FlaskConical className="w-6 h-6" />
              <h2 className="text-xl font-bold">Chemistry Test</h2>
            </div>
            <div className="space-y-6">
              <p className="font-medium">What is the pH of a 0.01 M solution of NaOH at 25°C?</p>
              <div className="space-y-3">
                <label className="flex items-center gap-3 p-4 rounded-xl border border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 cursor-pointer transition-colors">
                  <input type="radio" name="chem-q1" id="q1-a" className="w-4 h-4 text-indigo-600" />
                  <span>A) 2</span>
                </label>
                <label className="flex items-center gap-3 p-4 rounded-xl border border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 cursor-pointer transition-colors">
                  <input type="radio" name="chem-q1" id="q1-b" className="w-4 h-4 text-indigo-600" />
                  <span>B) 12</span>
                </label>
                <label className="flex items-center gap-3 p-4 rounded-xl border border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 cursor-pointer transition-colors">
                  <input type="radio" name="chem-q1" id="q1-c" className="w-4 h-4 text-indigo-600" />
                  <span>C) 7</span>
                </label>
                <label className="flex items-center gap-3 p-4 rounded-xl border border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 cursor-pointer transition-colors">
                  <input type="radio" name="chem-q1" id="q1-d" className="w-4 h-4 text-indigo-600" />
                  <span>D) 10</span>
                </label>
              </div>
            </div>
          </div>

          <div className="p-8 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm">
            <div className="flex items-center gap-3 mb-6 text-blue-600">
              <Atom className="w-6 h-6" />
              <h2 className="text-xl font-bold">Physics Test</h2>
            </div>
            <div className="space-y-6">
              <p className="font-medium">A car accelerates from rest at a constant rate of 5 m/s². How far has it traveled after 4 seconds?</p>
              <div className="space-y-3">
                <button className="w-full text-left p-4 rounded-xl border border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors choice">
                  A) 20 meters
                </button>
                <button className="w-full text-left p-4 rounded-xl border border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors choice">
                  B) 40 meters
                </button>
                <button className="w-full text-left p-4 rounded-xl border border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors choice">
                  C) 80 meters
                </button>
                <button className="w-full text-left p-4 rounded-xl border border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors choice">
                  D) 10 meters
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* NO NOTIFICATIONS OR TOASTS - STEALTH MODE */}
    </div>
  );
}
