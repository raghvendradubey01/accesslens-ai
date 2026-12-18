import { useEffect, useRef, useState } from 'react';
import { Accessibility, ArrowLeftRight, AudioLines, Check, ChevronRight, CircleHelp, Clipboard, FileImage, Languages, LoaderCircle, Mic, Pause, Play, ScanText, Sparkles, Upload, Volume2, VolumeX } from 'lucide-react';
import { createWorker } from 'tesseract.js';

type Status = 'idle' | 'reading' | 'done' | 'error';

const sampleText = 'Welcome to the public library.\nPlease keep your phone on silent mode.\nपुस्तकालय में आपका स्वागत है। कृपया अपना मोबाइल साइलेंट मोड पर रखें।';

export default function App() {
  const [image, setImage] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const [text, setText] = useState('');
  const [translated, setTranslated] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [progress, setProgress] = useState(0);
  const [sourceLang, setSourceLang] = useState<'en' | 'hi'>('en');
  const [targetLang, setTargetLang] = useState<'en' | 'hi'>('hi');
  const [translating, setTranslating] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [notice, setNotice] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  const loadImage = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setNotice('Please choose an image file (JPG, PNG or WEBP).');
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setNotice('Image is larger than 12 MB. Please choose a smaller image.');
      return;
    }
    setNotice('');
    setFileName(file.name);
    setImage(URL.createObjectURL(file));
    setText('');
    setTranslated('');
    setStatus('idle');
  };

  const runOcr = async () => {
    if (!image) return;
    setStatus('reading');
    setProgress(0);
    setNotice('First-time language data may take a little while to download.');
    try {
      const worker = await createWorker('eng+hin', 1, {
        logger: (message) => {
          if (message.status === 'recognizing text') setProgress(Math.round(message.progress * 100));
        },
      });
      const result = await worker.recognize(image);
      await worker.terminate();
      const extracted = result.data.text.trim();
      setText(extracted);
      setTranslated('');
      setStatus(extracted ? 'done' : 'error');
      setNotice(extracted ? 'Text extracted. You can edit it before translating or listening.' : 'No readable text found. Try a sharper, brighter image.');
    } catch (error) {
      console.error(error);
      setStatus('error');
      setNotice('OCR could not run. Check your internet connection and try again.');
    }
  };

  const translateText = async () => {
    if (!text.trim()) {
      setNotice('Add or extract some text first.');
      return;
    }
    setTranslating(true);
    setNotice('');
    try {
      const params = new URLSearchParams({ q: text, langpair: sourceLang + '|' + targetLang });
      const response = await fetch('https://api.mymemory.translated.net/get?' + params.toString());
      if (!response.ok) throw new Error('Translation service unavailable');
      const data = await response.json();
      if (data.responseStatus !== 200 || !data.responseData?.translatedText) throw new Error('No translation returned');
      setTranslated(data.responseData.translatedText);
      setNotice('Translation ready. Please review important names and details.');
    } catch {
      setNotice('Translation service is temporarily unavailable. Your extracted text is safe—please try again.');
    } finally {
      setTranslating(false);
    }
  };

  const speak = (value: string) => {
    if (!value.trim() || !('speechSynthesis' in window)) {
      setNotice('Text-to-speech is not supported in this browser.');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(value);
    utterance.lang = value.match(/[\u0900-\u097F]/) ? 'hi-IN' : 'en-US';
    utterance.rate = 0.9;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    window.speechSynthesis.cancel();
    setSpeaking(false);
  };

  const useSample = () => {
    setText(sampleText);
    setTranslated('');
    setStatus('done');
    setNotice('Sample text loaded. Try translation or read aloud.');
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="AccessLens home">
          <span className="brand-mark"><Accessibility size={23} /></span>
          <span>accesslens<span className="brand-ai">.ai</span></span>
        </a>
        <div className="top-actions"><span className="free-pill"><span /> Free to use</span><a href="#how-it-works">How it works <ChevronRight size={15} /></a></div>
      </header>

      <section className="hero">
        <div className="eyebrow"><Sparkles size={14} /> YOUR EVERYDAY ACCESSIBILITY COMPANION</div>
        <h1>Information should be<br /><span>accessible to everyone.</span></h1>
        <p>Turn printed words into something you can understand, translate and listen to—in English or Hindi.</p>
        <div className="feature-chips">
          <span><ScanText size={15} /> Hindi + English OCR</span>
          <span><Languages size={15} /> Bilingual translation</span>
          <span><AudioLines size={15} /> Read aloud</span>
        </div>
      </section>

      <section className="workspace" aria-label="Accessibility workspace">
        <div className="workspace-heading">
          <div><div className="step-label">STEP 01</div><h2>Upload an image</h2><p>Choose a photo of a notice, menu, document or sign.</p></div>
          <span className="step-icon"><FileImage size={20} /></span>
        </div>
        <div className={'upload-zone ' + (image ? 'has-image' : '')}>
          {image ? <div className="preview-wrap"><img src={image} alt="Uploaded document preview" /><button className="remove-image" onClick={() => { setImage(null); setFileName(''); setStatus('idle'); }}>Change image</button></div> : <>
            <div className="upload-icon"><Upload size={24} /></div>
            <strong>Drop your image here</strong>
            <span>or choose a file from your device</span>
            <button className="primary-button compact" onClick={() => inputRef.current?.click()}><Upload size={16} /> Choose image</button>
            <small>JPG, PNG or WEBP · Up to 12 MB</small>
          </>}
          <input ref={inputRef} type="file" accept="image/*" hidden onChange={(event) => loadImage(event.target.files?.[0])} />
        </div>
        {image && <div className="file-row"><FileImage size={16} /><span>{fileName}</span><Check size={16} className="check-icon" /></div>}
        <button className="primary-button full-button" disabled={!image || status === 'reading'} onClick={runOcr}>
          {status === 'reading' ? <><LoaderCircle className="spin" size={18} /> Reading image… {progress}%</> : <><ScanText size={18} /> Extract text from image</>}
        </button>
        {status === 'reading' && <div className="progress-track"><div style={{ width: progress + '%' }} /></div>}

        <div className="divider-label"><span>OR</span></div>
        <button className="sample-button" onClick={useSample}>Try a sample document <ChevronRight size={16} /></button>

        <div className="workspace-heading result-heading">
          <div><div className="step-label">STEP 02</div><h2>Your extracted text</h2><p>Review or edit the text before using the tools.</p></div>
          <span className="step-icon"><Clipboard size={20} /></span>
        </div>
        <label className="sr-only" htmlFor="extracted-text">Extracted text</label>
        <textarea id="extracted-text" value={text} onChange={(event) => setText(event.target.value)} placeholder="Your extracted text will appear here. You can also type or paste text directly…" rows={6} />
        <div className="text-meta"><span>{text.length} characters</span><span>Editable text</span></div>

        <div className="workspace-heading result-heading">
          <div><div className="step-label">STEP 03</div><h2>Make it work for you</h2><p>Translate your text or listen to it out loud.</p></div>
          <span className="step-icon"><AudioLines size={20} /></span>
        </div>
        <div className="tools-grid">
          <div className="tool-card">
            <div className="tool-title"><span className="tool-icon purple"><Languages size={18} /></span><div><strong>Translate text</strong><small>English ↔ Hindi</small></div></div>
            <div className="language-row">
              <select aria-label="Source language" value={sourceLang} onChange={(e) => { setSourceLang(e.target.value as 'en'|'hi'); setTargetLang(e.target.value === 'en' ? 'hi' : 'en'); setTranslated(''); }}><option value="en">English</option><option value="hi">Hindi</option></select>
              <ArrowLeftRight size={16} />
              <select aria-label="Target language" value={targetLang} onChange={(e) => { setTargetLang(e.target.value as 'en'|'hi'); setSourceLang(e.target.value === 'en' ? 'hi' : 'en'); setTranslated(''); }}><option value="hi">Hindi</option><option value="en">English</option></select>
            </div>
            <button className="secondary-button" disabled={!text.trim() || translating} onClick={translateText}>{translating ? <><LoaderCircle className="spin" size={16} /> Translating…</> : <><Languages size={16} /> Translate</>}</button>
            {translated && <div className="translation-result"><div className="result-label">TRANSLATION</div><p>{translated}</p><button className="text-button" onClick={() => speak(translated)}><Volume2 size={15} /> Listen to translation</button></div>}
          </div>
          <div className="tool-card">
            <div className="tool-title"><span className="tool-icon orange"><Volume2 size={18} /></span><div><strong>Listen to text</strong><small>Browser-powered speech</small></div></div>
            <p className="tool-description">Hear your extracted text spoken aloud. Hindi and English voices depend on your device.</p>
            <button className="secondary-button" disabled={!text.trim()} onClick={() => speaking ? stopSpeaking() : speak(text)}>{speaking ? <><Pause size={16} /> Stop reading</> : <><Play size={16} /> Read aloud</>}</button>
            <span className="privacy-note"><VolumeX size={13} /> Audio is generated on your device</span>
          </div>
        </div>

        {notice && <div className="notice" role="status"><CircleHelp size={16} /><span>{notice}</span></div>}
      </section>

      <section className="how-section" id="how-it-works">
        <div className="eyebrow">SIMPLE BY DESIGN</div><h2>Three steps. More independence.</h2>
        <div className="how-grid">
          <div><span>01</span><ScanText size={22} /><strong>Capture</strong><p>Upload a photo of printed information.</p></div>
          <div><span>02</span><Languages size={22} /><strong>Understand</strong><p>Extract and translate Hindi or English text.</p></div>
          <div><span>03</span><AudioLines size={22} /><strong>Listen</strong><p>Hear the words with text-to-speech.</p></div>
        </div>
      </section>

      <footer><a className="brand footer-brand" href="#"><span className="brand-mark"><Accessibility size={19} /></span><span>accesslens<span className="brand-ai">.ai</span></span></a><p>Built for a more inclusive world. <span>Made with care ♡</span></p><small>AccessLens is an assistive reading tool, not a replacement for professional or safety-critical guidance.</small></footer>
    </main>
  );
}