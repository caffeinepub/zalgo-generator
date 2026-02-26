import { useState, useCallback } from 'react';
import { Copy, Trash2, Zap } from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';

// ─── Zalgo character sets ───────────────────────────────────────────────────
const ZALGO_UP = [
  '\u030d', '\u030e', '\u0304', '\u0305', '\u033f', '\u0311', '\u0306',
  '\u0310', '\u0352', '\u0357', '\u0351', '\u0307', '\u0308', '\u030a',
  '\u0342', '\u0343', '\u0344', '\u034a', '\u034b', '\u034c', '\u0303',
  '\u0302', '\u030c', '\u0350', '\u0300', '\u0301', '\u030b', '\u030f',
  '\u0312', '\u0313', '\u0314', '\u033d', '\u0309', '\u0363', '\u0364',
  '\u0365', '\u0366', '\u0367', '\u0368', '\u0369', '\u036a', '\u036b',
  '\u036c', '\u036d', '\u036e', '\u036f', '\u033e', '\u035b', '\u0346',
  '\u031a',
];

const ZALGO_MID = [
  '\u0315', '\u031b', '\u0340', '\u0341', '\u0358', '\u0321', '\u0322',
  '\u0327', '\u0328', '\u0334', '\u0335', '\u0336', '\u034f', '\u035c',
  '\u035d', '\u035e', '\u035f', '\u0360', '\u0362', '\u0338', '\u0337',
  '\u0361', '\u0489',
];

const ZALGO_DOWN = [
  '\u0316', '\u0317', '\u0318', '\u0319', '\u031c', '\u031d', '\u031e',
  '\u031f', '\u0320', '\u0324', '\u0325', '\u0326', '\u0329', '\u032a',
  '\u032b', '\u032c', '\u032d', '\u032e', '\u032f', '\u0330', '\u0331',
  '\u0332', '\u0333', '\u0339', '\u033a', '\u033b', '\u033c', '\u0345',
  '\u0347', '\u0348', '\u0349', '\u034d', '\u034e', '\u0353', '\u0354',
  '\u0355', '\u0356', '\u0359', '\u035a', '\u0323',
];

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFrom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateZalgo(text: string, level: number): string {
  if (!text) return '';
  // level 1–10 → intensity 1–20 marks per direction
  const intensity = Math.ceil(level * 2);
  return text
    .split('')
    .map((char) => {
      if (char === '\n' || char === ' ') return char;
      let result = char;
      const upCount = randomInt(0, intensity);
      const midCount = randomInt(0, Math.ceil(intensity / 2));
      const downCount = randomInt(0, intensity);
      for (let i = 0; i < upCount; i++) result += randomFrom(ZALGO_UP);
      for (let i = 0; i < midCount; i++) result += randomFrom(ZALGO_MID);
      for (let i = 0; i < downCount; i++) result += randomFrom(ZALGO_DOWN);
      return result;
    })
    .join('');
}

// ─── Glitch text component ───────────────────────────────────────────────────
function ZalgoOutput({ text }: { text: string }) {
  if (!text) {
    return (
      <div className="zalgo-placeholder">
        <span className="placeholder-text">Your corrupted text will appear here…</span>
      </div>
    );
  }
  return (
    <div className="zalgo-result-text" aria-label="Zalgo output">
      {text}
    </div>
  );
}

// ─── Main App ────────────────────────────────────────────────────────────────
export default function App() {
  const [inputText, setInputText] = useState('');
  const [zalgoText, setZalgoText] = useState('');
  const [scaryLevel, setScaryLevel] = useState(5);

  const handleGenerate = useCallback(() => {
    if (!inputText.trim()) {
      toast.error('Enter some text first!');
      return;
    }
    setZalgoText(generateZalgo(inputText, scaryLevel));
  }, [inputText, scaryLevel]);

  const handleCopy = useCallback(async () => {
    if (!zalgoText) {
      toast.error('Nothing to copy yet!');
      return;
    }
    try {
      await navigator.clipboard.writeText(zalgoText);
      toast.success('Copied to clipboard!');
    } catch {
      toast.error('Failed to copy.');
    }
  }, [zalgoText]);

  const handleClear = useCallback(() => {
    setInputText('');
    setZalgoText('');
  }, []);

  return (
    <div className="app-root">
      {/* Ambient background effects */}
      <div className="bg-orb bg-orb-1" aria-hidden="true" />
      <div className="bg-orb bg-orb-2" aria-hidden="true" />
      <div className="scanlines" aria-hidden="true" />

      {/* Header */}
      <header className="app-header">
        <div className="header-inner">
          <div className="logo-group">
            <Zap className="logo-icon" aria-hidden="true" />
            <h1 className="logo-title">
              <span className="logo-z">Z</span>algo
              <span className="logo-gen"> Generator</span>
            </h1>
          </div>
          <p className="header-tagline">Corrupt your text. Embrace the void.</p>
        </div>
      </header>

      {/* Main content */}
      <main className="app-main">
        <div className="editor-grid">
          {/* Left panel — input */}
          <section className="panel panel-input" aria-label="Input panel">
            <div className="panel-header">
              <span className="panel-label">Normal Text</span>
              <span className="panel-hint">Type something innocent…</span>
            </div>
            <Textarea
              className="zalgo-textarea"
              placeholder="Hi, I like cats"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              rows={10}
              spellCheck={false}
            />

            {/* Scary Level slider */}
            <div className="slider-section">
              <div className="slider-header">
                <span className="slider-label">Scary Level</span>
                <span className="slider-value">{scaryLevel}</span>
              </div>
              <Slider
                min={1}
                max={10}
                step={1}
                value={[scaryLevel]}
                onValueChange={([v]) => setScaryLevel(v)}
                className="zalgo-slider"
              />
              <div className="slider-ticks">
                <span>Mild</span>
                <span>Moderate</span>
                <span>Extreme</span>
              </div>
            </div>

            {/* Generate button */}
            <Button
              className="btn-generate"
              onClick={handleGenerate}
              size="lg"
            >
              <Zap className="btn-icon" aria-hidden="true" />
              Create Zalgo!
            </Button>
          </section>

          {/* Right panel — output */}
          <section className="panel panel-output" aria-label="Output panel">
            <div className="panel-header">
              <span className="panel-label">Zalgo Output</span>
              <span className="panel-hint">The corruption awaits…</span>
            </div>

            <div className="output-area">
              <ZalgoOutput text={zalgoText} />
            </div>

            {/* Action buttons */}
            <div className="action-buttons">
              <Button
                variant="outline"
                className="btn-action btn-copy"
                onClick={handleCopy}
                disabled={!zalgoText}
              >
                <Copy className="btn-icon-sm" aria-hidden="true" />
                Copy to Clipboard
              </Button>
              <Button
                variant="outline"
                className="btn-action btn-clear"
                onClick={handleClear}
                disabled={!inputText && !zalgoText}
              >
                <Trash2 className="btn-icon-sm" aria-hidden="true" />
                Clear All
              </Button>
            </div>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <p className="footer-text">
          © {new Date().getFullYear()} Zalgo Generator &nbsp;·&nbsp; Built with{' '}
          <span className="footer-heart" aria-label="love">♥</span>{' '}using{' '}
          <a
            href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
              typeof window !== 'undefined' ? window.location.hostname : 'zalgo-generator'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="footer-link"
          >
            caffeine.ai
          </a>
        </p>
      </footer>

      <Toaster theme="dark" position="bottom-right" />
    </div>
  );
}
