import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  onSnapshot,
  arrayUnion,
  arrayRemove,
} from 'firebase/firestore';
import {
  Bell,
  BookOpen,
  Calendar,
  Check,
  CheckCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock,
  Download,
  Edit3,
  Eye,
  EyeOff,
  File,
  FileSpreadsheet,
  FileText,
  Film,
  FolderOpen,
  GraduationCap,
  Home,
  Image as ImageIcon,
  Loader2,
  LogOut,
  MessageSquare,
  Music,
  Paperclip,
  Plus,
  Presentation,
  Search,
  Send,
  ShieldAlert,
  Smile,
  Sparkles,
  Trash2,
  Upload,
  User,
  Users,
  Video,
  Wifi,
  BatteryCharging,
  X,
} from 'lucide-react';

// ============================================================================
// FIREBASE CONFIGURATION & INITIALIZATION
// ============================================================================
const firebaseConfig = {
  apiKey: "AIzaSyAAa71O9N-pcdR7ry_KTxCnb2qx1XtkWM8",
  authDomain: "tutbuddy-56.firebaseapp.com",
  projectId: "tutbuddy-56",
  storageBucket: "tutbuddy-56.firebasestorage.app",
  messagingSenderId: "582420441248",
  appId: "1:582420441248:web:85d7a3ffc0d10df6a781c5",
  measurementId: "G-GKPZ0BGLYP",
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const APP_ID = 'tutbuddy-56';
const APP_VERSION = 'v1.0.0-beta';

const colRef = (name) => collection(db, 'artifacts', APP_ID, 'public', 'data', name);
const docRef = (name, id) => doc(db, 'artifacts', APP_ID, 'public', 'data', name, id);

// ============================================================================
// TUTBUDDY CUSTOM VECTOR LOGO COMPONENT
// ============================================================================
function TutBuddyLogo({ size = 'md' }) {
  const dims = size === 'sm' ? 'w-9 h-9 rounded-xl' : 'w-16 h-16 rounded-2xl';
  const svgDims = size === 'sm' ? 'w-5 h-5' : 'w-9 h-9';
  return (
    <div
      className={`${dims} bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-700 flex items-center justify-center shadow-md shrink-0`}
    >
      <svg viewBox="0 0 64 64" className={svgDims} fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M32 12L8 24L32 36L56 24L32 12Z" fill="#FFFFFF" />
        <path
          d="M16 30.5V41C16 45.8 23.2 50 32 50C40.8 50 48 45.8 48 41V30.5L32 38.5L16 30.5Z"
          fill="#E0E7FF"
        />
        <path d="M51 25.5V40" stroke="#FBBF24" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="51" cy="41.5" r="2.5" fill="#FBBF24" />
      </svg>
    </div>
  );
}

// ============================================================================
// CONSTANTS & HELPERS
// ============================================================================
const CLASSES_1_TO_12 = Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`);
const SUBJECTS_LIST = [
  'Mathematics',
  'Science',
  'Physics',
  'Chemistry',
  'Biology',
  'English',
  'Hindi',
  'Social Studies',
  'Computer Science',
  'Economics',
  'Accountancy',
  'Others',
];
const ACCEPTED_FILE_TYPES =
  '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.csv,.txt,.jpg,.jpeg,.png,.webp,.mp4,.webm,.mp3,.wav,.m4a';
const QUICK_EMOJIS = ['😊', '👍', '❤️', '🙏', '👏', '🎉', '📚', '✅', '🤔', '🔥', '💯', '✍️'];
const REACTION_EMOJIS = ['👍', '❤️', '😂', '👏', '🔥', '✅'];

const formatBytes = (bytes = 0) => {
  if (!bytes || bytes <= 0) return '0 KB';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
};

const formatTime = (isoOrMs) => {
  if (!isoOrMs) return '';
  const d = new Date(isoOrMs);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const uploadFileWithProgress = (file, onProgress) =>
  new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No file selected.'));
      return;
    }
    if (file.size > 720 * 1024) {
      reject(
        new Error(
          `File "${file.name}" (${formatBytes(file.size)}) exceeds the 720 KB direct cloud limit. Please compress or upload a smaller file.`
        )
      );
      return;
    }

    let simulated = 8;
    if (onProgress) onProgress(simulated);
    const timer = setInterval(() => {
      simulated = Math.min(simulated + 14, 88);
      if (onProgress) onProgress(simulated);
    }, 90);

    const reader = new FileReader();
    reader.onprogress = (evt) => {
      if (evt.lengthComputable && onProgress) {
        const pct = Math.min(95, Math.max(simulated, Math.round((evt.loaded / evt.total) * 95)));
        onProgress(pct);
      }
    };
    reader.onload = () => {
      clearInterval(timer);
      if (onProgress) onProgress(100);
      resolve({
        name: file.name,
        size: file.size,
        type: file.type || 'application/octet-stream',
        url: reader.result,
      });
    };
    reader.onerror = () => {
      clearInterval(timer);
      reject(new Error('Failed to read selected file.'));
    };
    reader.readAsDataURL(file);
  });

// ============================================================================
// OFFICE / DOCUMENT DECODER FOR IN-APP UNIVERSAL VIEWER
// ============================================================================
const dataUrlToUint8Array = (dataUrl) => {
  const base64 = dataUrl.split(',')[1] || '';
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
};

async function inflateRawBytes(compressed) {
  if (typeof DecompressionStream === 'undefined') return null;
  const ds = new DecompressionStream('deflate-raw');
  const writer = ds.writable.getWriter();
  writer.write(compressed);
  writer.close();
  const ab = await new Response(ds.readable).arrayBuffer();
  return new Uint8Array(ab);
}

async function extractZipEntries(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const decoder = new TextDecoder('utf-8', { fatal: false });
  const entries = {};
  let offset = 0;

  while (offset + 30 < bytes.length) {
    const sig = view.getUint32(offset, true);
    if (sig !== 0x04034b50) break;
    const compression = view.getUint16(offset + 8, true);
    const compSize = view.getUint32(offset + 18, true);
    const nameLen = view.getUint16(offset + 26, true);
    const extraLen = view.getUint16(offset + 28, true);
    const name = decoder.decode(bytes.subarray(offset + 30, offset + 30 + nameLen));
    const dataStart = offset + 30 + nameLen + extraLen;
    const rawData = bytes.subarray(dataStart, dataStart + compSize);

    try {
      if (compression === 0) {
        entries[name] = decoder.decode(rawData);
      } else if (compression === 8) {
        const inflated = await inflateRawBytes(rawData);
        if (inflated) entries[name] = decoder.decode(inflated);
      }
    } catch {
      // Skip unreadable entry
    }
    offset = dataStart + compSize;
  }
  return entries;
}

// ============================================================================
// UNIVERSAL IN-APP FILE VIEWER MODAL (PDF, DOC/DOCX, XLS/XLSX/CSV, PPT/PPTX, AUDIO, VIDEO, IMAGE)
// ============================================================================
function FilePreviewModal({ file, onClose, onSaveOffline, isSavedOffline }) {
  const [isParsing, setIsParsing] = useState(true);
  const [blobUrl, setBlobUrl] = useState('');
  const [docParagraphs, setDocParagraphs] = useState([]);
  const [slides, setSlides] = useState([]);
  const [sheetRows, setSheetRows] = useState([]);
  const [plainText, setPlainText] = useState('');

  const fileName = (file?.name || 'Document').toLowerCase();
  const mime = (file?.type || '').toLowerCase();
  const url = file?.url || '';

  const isPdf = mime.includes('pdf') || fileName.endsWith('.pdf');
  const isImage = mime.startsWith('image/') || /\.(png|jpe?g|gif|webp|svg)$/.test(fileName);
  const isVideo = mime.startsWith('video/') || /\.(mp4|webm|ogg|mov)$/.test(fileName);
  const isAudio = mime.startsWith('audio/') || /\.(mp3|wav|m4a|aac|ogg)$/.test(fileName);
  const isDocx = fileName.endsWith('.docx');
  const isDoc = fileName.endsWith('.doc') && !isDocx;
  const isPptx = fileName.endsWith('.pptx');
  const isPpt = fileName.endsWith('.ppt') && !isPptx;
  const isXlsx = fileName.endsWith('.xlsx');
  const isCsvOrTxt = fileName.endsWith('.csv') || fileName.endsWith('.txt') || mime.startsWith('text/');

  useEffect(() => {
    let createdBlobUrl = '';
    let cancelled = false;

    const prepareContent = async () => {
      setIsParsing(true);
      setDocParagraphs([]);
      setSlides([]);
      setSheetRows([]);
      setPlainText('');

      try {
        if (!url) {
          setIsParsing(false);
          return;
        }

        if (isPdf && url.startsWith('data:')) {
          const bytes = dataUrlToUint8Array(url);
          const blob = new Blob([bytes], { type: 'application/pdf' });
          createdBlobUrl = URL.createObjectURL(blob);
          if (!cancelled) setBlobUrl(createdBlobUrl);
        } else if (isDocx && url.startsWith('data:')) {
          const entries = await extractZipEntries(dataUrlToUint8Array(url));
          const xml = entries['word/document.xml'] || '';
          const parsed = new DOMParser().parseFromString(xml, 'application/xml');
          const pNodes = Array.from(parsed.getElementsByTagName('w:p'));
          const paras = pNodes
            .map((p) =>
              Array.from(p.getElementsByTagName('w:t'))
                .map((t) => t.textContent)
                .join('')
            )
            .filter((line) => line.trim().length > 0);
          if (!cancelled) setDocParagraphs(paras);
        } else if ((isDoc || isPpt) && url.startsWith('data:')) {
          const bytes = dataUrlToUint8Array(url);
          const raw = new TextDecoder('latin1').decode(bytes);
          const runs = raw.match(/[A-Za-z0-9 ,.;:!?'"()\-_/]{6,}/g) || [];
          const cleaned = runs
            .map((r) => r.trim())
            .filter((r) => !/^(Root Entry|WordDocument|PowerPoint|Microsoft|SummaryInformation)/i.test(r))
            .slice(0, 80);
          if (!cancelled) setDocParagraphs(cleaned);
        } else if (isPptx && url.startsWith('data:')) {
          const entries = await extractZipEntries(dataUrlToUint8Array(url));
          const slideKeys = Object.keys(entries)
            .filter((k) => /^ppt\/slides\/slide\d+\.xml$/.test(k))
            .sort((a, b) => {
              const na = parseInt(a.match(/\d+/)?.[0] || '0', 10);
              const nb = parseInt(b.match(/\d+/)?.[0] || '0', 10);
              return na - nb;
            });
          const parsedSlides = slideKeys.map((key, idx) => {
            const parsed = new DOMParser().parseFromString(entries[key], 'application/xml');
            const lines = Array.from(parsed.getElementsByTagName('a:t'))
              .map((t) => t.textContent?.trim())
              .filter(Boolean);
            return { number: idx + 1, lines };
          });
          if (!cancelled) setSlides(parsedSlides);
        } else if (isXlsx && url.startsWith('data:')) {
          const entries = await extractZipEntries(dataUrlToUint8Array(url));
          const sharedStrings = [];
          if (entries['xl/sharedStrings.xml']) {
            const ssDoc = new DOMParser().parseFromString(entries['xl/sharedStrings.xml'], 'application/xml');
            Array.from(ssDoc.getElementsByTagName('si')).forEach((si) => {
              const txt = Array.from(si.getElementsByTagName('t'))
                .map((t) => t.textContent)
                .join('');
              sharedStrings.push(txt);
            });
          }
          const sheetKey = Object.keys(entries).find((k) => /^xl\/worksheets\/sheet1\.xml$/.test(k));
          if (sheetKey) {
            const sDoc = new DOMParser().parseFromString(entries[sheetKey], 'application/xml');
            const rows = Array.from(sDoc.getElementsByTagName('row')).map((row) =>
              Array.from(row.getElementsByTagName('c')).map((c) => {
                const tAttr = c.getAttribute('t');
                const v = c.getElementsByTagName('v')[0]?.textContent || '';
                if (tAttr === 's') return sharedStrings[parseInt(v, 10)] ?? v;
                return v;
              })
            );
            if (!cancelled) setSheetRows(rows);
          }
        } else if (isCsvOrTxt && url.startsWith('data:')) {
          const bytes = dataUrlToUint8Array(url);
          const text = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
          if (!cancelled) {
            if (fileName.endsWith('.csv')) {
              setSheetRows(text.split(/\r?\n/).filter(Boolean).map((line) => line.split(',')));
            } else {
              setPlainText(text);
            }
          }
        }
      } catch {
        // Fallback handled in UI
      } finally {
        if (!cancelled) setIsParsing(false);
      }
    };

    prepareContent();
    return () => {
      cancelled = true;
      if (createdBlobUrl) URL.revokeObjectURL(createdBlobUrl);
    };
  }, [url, fileName, isPdf, isDocx, isDoc, isPptx, isPpt, isXlsx, isCsvOrTxt]);

  if (!file) return null;

  const triggerDownload = () => {
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name || 'tutbuddy-document';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xs flex flex-col">
      <div className="flex items-center justify-between gap-2 px-3 sm:px-5 py-3 bg-slate-900 border-b border-slate-800 text-white">
        <div className="min-w-0 flex-1">
          <p className="text-xs sm:text-sm font-bold truncate">{file.name}</p>
          <p className="text-[10px] text-slate-400">
            {formatBytes(file.size)} • Universal In-App Viewer
          </p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {onSaveOffline && (
            <button
              type="button"
              onClick={() => onSaveOffline(file)}
              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 transition-colors ${
                isSavedOffline
                  ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white'
              }`}
            >
              <Download className="w-3.5 h-3.5" />
              {isSavedOffline ? 'Saved Offline' : 'Save Offline'}
            </button>
          )}
          <button
            type="button"
            onClick={triggerDownload}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200"
            title="Download to Device"
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-rose-600 text-white transition-colors"
            title="Close Viewer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto flex items-center justify-center p-3 sm:p-5 bg-slate-950">
        {isParsing ? (
          <div className="text-center text-slate-300 space-y-2 py-8">
            <Loader2 className="w-7 h-7 animate-spin mx-auto text-indigo-400" />
            <p className="text-xs font-semibold">Rendering document preview...</p>
          </div>
        ) : isPdf ? (
          <div className="w-full h-full max-w-4xl bg-white rounded-2xl overflow-hidden shadow-2xl">
            <iframe
              src={`${blobUrl || url}#toolbar=1`}
              title={file.name}
              className="w-full h-full min-h-[72vh] border-0"
            />
          </div>
        ) : isImage ? (
          <img
            src={url}
            alt={file.name}
            className="max-w-full max-h-[78vh] rounded-2xl shadow-2xl object-contain"
          />
        ) : isVideo ? (
          <div className="w-full max-w-3xl space-y-3">
            <video
              src={url}
              controls
              autoPlay
              playsInline
              className="w-full max-h-[65vh] rounded-2xl shadow-2xl bg-black border border-slate-800"
            />
            <p className="text-center text-xs text-slate-400">
              Playing {file.name} • Tap Save Offline to watch anytime
            </p>
          </div>
        ) : isAudio ? (
          <div className="bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-800 w-full max-w-md text-center space-y-4 shadow-xl">
            <div className="w-16 h-16 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto">
              <Music className="w-8 h-8" />
            </div>
            <p className="text-xs text-slate-200 font-bold break-all">{file.name}</p>
            <audio src={url} controls autoPlay className="w-full" />
          </div>
        ) : (isDocx || isDoc) && docParagraphs.length > 0 ? (
          <div className="w-full max-w-3xl bg-white text-slate-900 rounded-2xl p-5 sm:p-8 shadow-2xl space-y-3 max-h-[78vh] overflow-y-auto">
            <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
              <span className="text-xs font-extrabold text-indigo-600 uppercase tracking-wider">
                Word Document Viewer
              </span>
              <span className="text-[11px] text-slate-400">{docParagraphs.length} sections</span>
            </div>
            {docParagraphs.map((p, idx) => (
              <p key={idx} className="text-xs sm:text-sm leading-relaxed text-slate-700">
                {p}
              </p>
            ))}
          </div>
        ) : (isPptx || isPpt) && (slides.length > 0 || docParagraphs.length > 0) ? (
          <div className="w-full max-w-3xl space-y-4 max-h-[78vh] overflow-y-auto">
            {slides.length > 0 ? (
              slides.map((s) => (
                <div
                  key={s.number}
                  className="bg-white text-slate-900 rounded-2xl p-5 sm:p-6 shadow-xl border border-slate-200 space-y-2"
                >
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-extrabold">
                    Slide {s.number}
                  </span>
                  {s.lines.map((line, i) => (
                    <p
                      key={i}
                      className={
                        i === 0
                          ? 'text-sm sm:text-base font-extrabold text-slate-900'
                          : 'text-xs sm:text-sm text-slate-700'
                      }
                    >
                      {line}
                    </p>
                  ))}
                </div>
              ))
            ) : (
              <div className="bg-white text-slate-900 rounded-2xl p-5 space-y-2">
                {docParagraphs.map((line, idx) => (
                  <p key={idx} className="text-xs sm:text-sm text-slate-700">
                    {line}
                  </p>
                ))}
              </div>
            )}
          </div>
        ) : sheetRows.length > 0 ? (
          <div className="w-full max-w-4xl bg-white text-slate-900 rounded-2xl overflow-auto shadow-2xl max-h-[78vh]">
            <table className="w-full text-left border-collapse text-xs">
              <tbody>
                {sheetRows.map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    className={rIdx === 0 ? 'bg-indigo-50 font-bold text-indigo-950' : 'border-t border-slate-100'}
                  >
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="px-3 py-2 border-r border-slate-100 whitespace-nowrap">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : plainText ? (
          <pre className="w-full max-w-3xl bg-white text-slate-800 rounded-2xl p-5 text-xs whitespace-pre-wrap overflow-auto max-h-[78vh] shadow-2xl">
            {plainText}
          </pre>
        ) : (
          <div className="bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-800 text-center w-full max-w-sm space-y-4">
            <File className="w-14 h-14 text-indigo-400 mx-auto" />
            <p className="text-sm font-bold text-white break-all">{file.name}</p>
            <p className="text-xs text-slate-400">
              Tap below to download and open this file on your device.
            </p>
            <button
              type="button"
              onClick={triggerDownload}
              className="w-full py-2.5 px-4 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-colors"
            >
              Download & Open File
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// AUTHENTICATION SCREEN (STRICT ROLE-LOCKED SIGN UP & SIGN IN + LOGO + BETA)
// ============================================================================
function AuthScreen({
  authMode,
  setAuthMode,
  authRole,
  setAuthRole,
  authName,
  setAuthName,
  authEmail,
  setAuthEmail,
  authPassword,
  setAuthPassword,
  authGrade,
  setAuthGrade,
  authCoachingName,
  setAuthCoachingName,
  authError,
  setAuthError,
  authLoading,
  handleAuthSubmit,
}) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="min-h-full w-full max-w-md sm:max-w-lg mx-auto flex flex-col justify-center py-4 sm:py-8 px-3">
      <div className="text-center mb-5 flex flex-col items-center">
        <TutBuddyLogo size="lg" />
        <div className="flex items-center justify-center gap-2 mt-3">
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">TutBuddy</h1>
          <span className="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-800 text-[10px] font-black uppercase tracking-wider">
            BETA
          </span>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">
          Class 1–12 Tuition & Study Hub • {APP_VERSION}
        </p>
      </div>

      <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-sm border border-slate-200 space-y-4">
        <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-2xl">
          <button
            type="button"
            onClick={() => {
              setAuthMode('signin');
              setAuthError('');
            }}
            className={`py-2 rounded-xl text-xs font-bold transition-all ${
              authMode === 'signin' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthMode('signup');
              setAuthError('');
            }}
            className={`py-2 rounded-xl text-xs font-bold transition-all ${
              authMode === 'signup' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600'
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleAuthSubmit} className="space-y-3">
          {authMode === 'signup' && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setAuthRole('student')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${
                    authRole === 'student'
                      ? 'bg-indigo-50 border-indigo-600 text-indigo-700'
                      : 'bg-white border-slate-200 text-slate-600'
                  }`}
                >
                  Student
                </button>
                <button
                  type="button"
                  onClick={() => setAuthRole('teacher')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${
                    authRole === 'teacher'
                      ? 'bg-indigo-50 border-indigo-600 text-indigo-700'
                      : 'bg-white border-slate-200 text-slate-600'
                  }`}
                >
                  Teacher
                </button>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              {authRole === 'student' ? (
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Select Class (1 to 12)
                  </label>
                  <select
                    value={authGrade}
                    onChange={(e) => setAuthGrade(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:border-indigo-500"
                  >
                    {CLASSES_1_TO_12.map((cls) => (
                      <option key={cls} value={cls}>
                        {cls}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Coaching / Institute Name
                  </label>
                  <input
                    type="text"
                    required
                    value={authCoachingName}
                    onChange={(e) => setAuthCoachingName(e.target.value)}
                    placeholder="e.g., Bright Future Academy"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
              )}
            </>
          )}

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Email Address</label>
            <input
              type="email"
              required
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="Enter password (min 6 characters)"
                className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {authError && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-semibold">
              {authError}
            </div>
          )}

          <button
            type="submit"
            disabled={authLoading}
            className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-extrabold transition-colors"
          >
            {authLoading
              ? 'Please wait...'
              : authMode === 'signin'
              ? 'Sign In'
              : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// TEACHER SCREENS (HOME, CLASSES, NOTES & EXAM PDFs, ASSIGNMENTS & GRADING)
// ============================================================================
function TeacherScreens({
  userProfile,
  activeTab,
  setActiveTab,
  classes,
  students,
  materials,
  assignments,
  submissions,
  onPreviewFile,
  onSaveOffline,
  offlineIds,
  showToast,
}) {
  if (userProfile?.role !== 'teacher') {
    return (
      <div className="p-6 text-center space-y-3">
        <ShieldAlert className="w-12 h-12 text-rose-600 mx-auto" />
        <h2 className="text-base font-extrabold text-slate-900">Access Denied</h2>
        <p className="text-xs text-slate-500">
          Teacher Dashboard is restricted exclusively to Teacher accounts.
        </p>
      </div>
    );
  }

  const [showClassModal, setShowClassModal] = useState(false);
  const [batchName, setBatchName] = useState('');
  const [batchGrade, setBatchGrade] = useState('Class 10');
  const [batchSubject, setBatchSubject] = useState('Mathematics');
  const [batchSchedule, setBatchSchedule] = useState('Mon, Wed, Fri • 4:00 PM');
  const [studentClassFilter, setStudentClassFilter] = useState('All');

  const [showMaterialModal, setShowMaterialModal] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState(null);
  const [docTitle, setDocTitle] = useState('');
  const [selectedBatchId, setSelectedBatchId] = useState('');
  const [matGrade, setMatGrade] = useState('Class 10');
  const [matSubject, setMatSubject] = useState('Mathematics');
  const [matCategory, setMatCategory] = useState('Note');
  const [matFile, setMatFile] = useState(null);
  const [uploadPct, setUploadPct] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [matFilterGrade, setMatFilterGrade] = useState('All');

  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignTitle, setAssignTitle] = useState('');
  const [assignDesc, setAssignDesc] = useState('');
  const [assignGrade, setAssignGrade] = useState('Class 10');
  const [assignSubject, setAssignSubject] = useState('Mathematics');
  const [assignDue, setAssignDue] = useState('');
  const [assignMaxMarks, setAssignMaxMarks] = useState('100');
  const [gradingSub, setGradingSub] = useState(null);
  const [gradeMarks, setGradeMarks] = useState('');
  const [gradeFeedback, setGradeFeedback] = useState('');

  const pendingSubmissions = useMemo(
    () => submissions.filter((s) => s.status !== 'graded'),
    [submissions]
  );

  const handleCreateClass = async (e) => {
    e.preventDefault();
    if (!batchName.trim()) return;
    try {
      const joinCode = `TB-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
      await addDoc(colRef('classes'), {
        name: batchName.trim(),
        grade: batchGrade,
        subject: batchSubject,
        schedule: batchSchedule.trim(),
        joinCode,
        teacherId: userProfile.uid,
        teacherName: userProfile.name,
        createdAt: new Date().toISOString(),
      });
      setBatchName('');
      setShowClassModal(false);
      showToast('Batch created successfully!');
    } catch (err) {
      showToast(err.message || 'Failed to create batch.', 'error');
    }
  };

  const handleBatchSelectForMaterial = (batchId) => {
    setSelectedBatchId(batchId);
    const found = classes.find((c) => c.id === batchId);
    if (found) {
      setMatGrade(found.grade);
      setMatSubject(found.subject);
    }
  };

  const openNewMaterialModal = () => {
    setEditingMaterial(null);
    setDocTitle('');
    setSelectedBatchId(classes[0]?.id || '');
    if (classes[0]) {
      setMatGrade(classes[0].grade);
      setMatSubject(classes[0].subject);
    }
    setMatCategory('Note');
    setMatFile(null);
    setUploadPct(0);
    setShowMaterialModal(true);
  };

  const openEditMaterialModal = (mat) => {
    setEditingMaterial(mat);
    setDocTitle(mat.title || '');
    setSelectedBatchId(mat.batchId || '');
    setMatGrade(mat.grade || 'Class 10');
    setMatSubject(mat.subject || 'Mathematics');
    setMatCategory(mat.category || 'Note');
    setMatFile(null);
    setUploadPct(0);
    setShowMaterialModal(true);
  };

  const handleSaveMaterial = async (e) => {
    e.preventDefault();
    setIsUploading(true);
    setUploadPct(0);
    try {
      const selectedBatch = classes.find((c) => c.id === selectedBatchId);
      let filePayload = editingMaterial?.file || null;

      if (matFile) {
        filePayload = await uploadFileWithProgress(matFile, (pct) => setUploadPct(pct));
      } else if (!editingMaterial) {
        throw new Error('Please choose a PDF or document file to upload.');
      }

      const finalTitle =
        docTitle.trim() ||
        (filePayload?.name ? filePayload.name.replace(/\.[^/.]+$/, '') : 'Study Material');

      const payload = {
        title: finalTitle,
        batchId: selectedBatch?.id || '',
        batchName: selectedBatch?.name || '',
        grade: matGrade,
        subject: matSubject,
        category: matCategory,
        file: filePayload,
        uploadedBy: userProfile.uid,
        teacherName: userProfile.name,
        updatedAt: new Date().toISOString(),
      };

      if (editingMaterial) {
        await updateDoc(docRef('materials', editingMaterial.id), payload);
        showToast('Study document updated!');
      } else {
        await addDoc(colRef('materials'), {
          ...payload,
          createdAt: new Date().toISOString(),
        });

        await addDoc(colRef('notifications'), {
          title:
            matCategory === 'Exam PDF'
              ? `New Exam PDF: ${finalTitle}`
              : `New Study Note: ${finalTitle}`,
          message: `${matGrade} • ${matSubject}${
            selectedBatch ? ` (${selectedBatch.name})` : ''
          } uploaded by ${userProfile.name}`,
          grade: matGrade,
          type: matCategory,
          readBy: [userProfile.uid],
          createdAt: new Date().toISOString(),
        });
        showToast(
          matCategory === 'Exam PDF'
            ? 'Exam PDF published & students notified!'
            : 'Study note uploaded!'
        );
      }

      setShowMaterialModal(false);
    } catch (err) {
      showToast(err.message || 'Upload failed.', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteMaterial = async (id) => {
    try {
      await deleteDoc(docRef('materials', id));
      showToast('Document removed.');
    } catch (err) {
      showToast(err.message || 'Failed to delete.', 'error');
    }
  };

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    if (!assignTitle.trim()) return;
    try {
      await addDoc(colRef('assignments'), {
        title: assignTitle.trim(),
        description: assignDesc.trim(),
        grade: assignGrade,
        subject: assignSubject,
        dueDate: assignDue,
        maxMarks: Number(assignMaxMarks) || 100,
        teacherId: userProfile.uid,
        teacherName: userProfile.name,
        createdAt: new Date().toISOString(),
      });
      setAssignTitle('');
      setAssignDesc('');
      setShowAssignModal(false);
      showToast('Assignment published!');
    } catch (err) {
      showToast(err.message || 'Failed to create assignment.', 'error');
    }
  };

  const handleGradeSubmission = async (e) => {
    e.preventDefault();
    if (!gradingSub) return;
    try {
      await updateDoc(docRef('submissions', gradingSub.id), {
        status: 'graded',
        marks: Number(gradeMarks),
        feedback: gradeFeedback.trim(),
        gradedAt: new Date().toISOString(),
      });
      await addDoc(colRef('notifications'), {
        title: `Assignment Graded: ${gradingSub.assignmentTitle}`,
        message: `You scored ${gradeMarks}/${gradingSub.maxMarks || 100}. ${gradeFeedback.trim()}`,
        targetUserId: gradingSub.studentId,
        readBy: [userProfile.uid],
        createdAt: new Date().toISOString(),
      });
      setGradingSub(null);
      setGradeMarks('');
      setGradeFeedback('');
      showToast('Submission graded & student notified!');
    } catch (err) {
      showToast(err.message || 'Failed to save grade.', 'error');
    }
  };

  if (activeTab === 'home') {
    return (
      <div className="space-y-4">
        <div className="bg-slate-900 text-white rounded-3xl p-4 sm:p-5 shadow-md space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] text-indigo-300 font-semibold">Instructor Control Center</p>
              <h2 className="text-lg sm:text-xl font-extrabold">{userProfile.name}</h2>
              {userProfile.coachingName && (
                <p className="text-xs text-slate-300">{userProfile.coachingName}</p>
              )}
            </div>
            <div className="w-11 h-11 rounded-2xl bg-indigo-600/30 border border-indigo-400/30 flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-indigo-300" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-1">
            <div className="bg-white/10 rounded-2xl p-2.5 text-center">
              <p className="text-lg font-black">{students.length}</p>
              <p className="text-[10px] text-slate-300">Students</p>
            </div>
            <div className="bg-white/10 rounded-2xl p-2.5 text-center">
              <p className="text-lg font-black">{classes.length}</p>
              <p className="text-[10px] text-slate-300">Batches</p>
            </div>
            <div className="bg-white/10 rounded-2xl p-2.5 text-center">
              <p className="text-lg font-black text-amber-300">{pendingSubmissions.length}</p>
              <p className="text-[10px] text-slate-300">Pending Reviews</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              setActiveTab('notes');
              openNewMaterialModal();
            }}
            className="bg-white p-3.5 rounded-2xl border border-slate-200 text-left hover:border-indigo-400 transition-colors space-y-1.5"
          >
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Upload className="w-4 h-4" />
            </div>
            <p className="text-xs font-extrabold text-slate-900">Upload Note / Exam PDF</p>
            <p className="text-[10px] text-slate-500">Select batch & notify students</p>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('assignments')}
            className="bg-white p-3.5 rounded-2xl border border-slate-200 text-left hover:border-indigo-400 transition-colors space-y-1.5"
          >
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <ClipboardList className="w-4 h-4" />
            </div>
            <p className="text-xs font-extrabold text-slate-900">Review Homework</p>
            <p className="text-[10px] text-slate-500">
              {pendingSubmissions.length} awaiting grades
            </p>
          </button>
        </div>

        <div className="bg-white rounded-3xl p-4 border border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-extrabold text-slate-900">Your Active Batches</h3>
            <button
              type="button"
              onClick={() => setActiveTab('classes')}
              className="text-[11px] font-bold text-indigo-600"
            >
              Manage All
            </button>
          </div>
          {classes.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-4">
              No batches created yet. Tap Classes to create your first Class 1–12 batch.
            </p>
          ) : (
            <div className="space-y-2">
              {classes.slice(0, 3).map((cls) => (
                <div
                  key={cls.id}
                  className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between"
                >
                  <div>
                    <p className="text-xs font-extrabold text-slate-900">{cls.name}</p>
                    <p className="text-[11px] text-slate-500">
                      {cls.grade} • {cls.subject}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-xl bg-indigo-100 text-indigo-700 text-[10px] font-extrabold">
                    {cls.joinCode}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (activeTab === 'classes') {
    const filteredStudents =
      studentClassFilter === 'All'
        ? students
        : students.filter((s) => s.grade === studentClassFilter);

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">Batches & Students</h2>
            <p className="text-[11px] text-slate-500">Manage Class 1–12 batches & enrolled students</p>
          </div>
          <button
            type="button"
            onClick={() => setShowClassModal(true)}
            className="px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> New Batch
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {classes.map((cls) => (
            <div key={cls.id} className="bg-white p-3.5 rounded-2xl border border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 text-[10px] font-extrabold">
                  {cls.grade}
                </span>
                <span className="text-[10px] font-bold text-slate-400">Code: {cls.joinCode}</span>
              </div>
              <h3 className="text-sm font-extrabold text-slate-900">{cls.name}</h3>
              <p className="text-xs text-slate-600">{cls.subject}</p>
              {cls.schedule && (
                <p className="text-[10px] text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {cls.schedule}
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="bg-white rounded-3xl p-4 border border-slate-200 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-extrabold text-slate-900">
              Registered Students ({filteredStudents.length})
            </h3>
            <select
              value={studentClassFilter}
              onChange={(e) => setStudentClassFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-[11px] bg-slate-50"
            >
              <option value="All">All Classes</option>
              {CLASSES_1_TO_12.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {filteredStudents.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-4">
              No students registered in this class yet.
            </p>
          ) : (
            <div className="space-y-2">
              {filteredStudents.map((st) => (
                <div
                  key={st.uid}
                  className="p-2.5 rounded-2xl bg-slate-50 flex items-center justify-between"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center">
                      {st.name?.[0]?.toUpperCase() || 'S'}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900">{st.name}</p>
                      <p className="text-[10px] text-slate-500">
                        {st.grade} • {st.email}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {showClassModal && (
          <div className="fixed inset-0 z-40 bg-slate-900/60 flex items-center justify-center p-4">
            <form
              onSubmit={handleCreateClass}
              className="bg-white rounded-3xl p-5 w-full max-w-md space-y-3 shadow-xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-slate-900">Create New Batch</h3>
                <button type="button" onClick={() => setShowClassModal(false)}>
                  <X className="w-4 h-4 text-slate-400" />
                </button>
              </div>
              <input
                type="text"
                required
                value={batchName}
                onChange={(e) => setBatchName(e.target.value)}
                placeholder="Batch Name (e.g., Morning Star Batch)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={batchGrade}
                  onChange={(e) => setBatchGrade(e.target.value)}
                  className="px-3 py-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  {CLASSES_1_TO_12.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select
                  value={batchSubject}
                  onChange={(e) => setBatchSubject(e.target.value)}
                  className="px-3 py-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  {SUBJECTS_LIST.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                value={batchSchedule}
                onChange={(e) => setBatchSchedule(e.target.value)}
                placeholder="Schedule (e.g., Mon-Fri 5:00 PM)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold"
              >
                Create Batch
              </button>
            </form>
          </div>
        )}
      </div>
    );
  }

  if (activeTab === 'notes') {
    const visibleMaterials =
      matFilterGrade === 'All'
        ? materials
        : materials.filter((m) => m.grade === matFilterGrade);

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">Notes & Exam PDFs</h2>
            <p className="text-[11px] text-slate-500">Upload by batch, class & subject</p>
          </div>
          <button
            type="button"
            onClick={openNewMaterialModal}
            className="px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center gap-1"
          >
            <Upload className="w-3.5 h-3.5" /> Upload
          </button>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {['All', ...CLASSES_1_TO_12].map((cls) => (
            <button
              key={cls}
              type="button"
              onClick={() => setMatFilterGrade(cls)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold shrink-0 ${
                matFilterGrade === cls
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-600'
              }`}
            >
              {cls}
            </button>
          ))}
        </div>

        {visibleMaterials.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center space-y-2">
            <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-xs font-bold text-slate-600">No documents uploaded yet</p>
            <p className="text-[11px] text-slate-400">
              Tap Upload to share class-wise notes or notify students about an Exam PDF.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {visibleMaterials.map((mat) => (
              <div
                key={mat.id}
                className="bg-white p-3.5 rounded-2xl border border-slate-200 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap gap-1">
                    <span
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold ${
                        mat.category === 'Exam PDF'
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-indigo-50 text-indigo-700'
                      }`}
                    >
                      {mat.category}
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700 text-[10px] font-bold">
                      {mat.grade} • {mat.subject}
                    </span>
                    {mat.batchName && (
                      <span className="px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                        Batch: {mat.batchName}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditMaterialModal(mat)}
                      className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteMaterial(mat.id)}
                      className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div>
                  <h3 className="text-xs sm:text-sm font-extrabold text-slate-900">{mat.title}</h3>
                  <p className="text-[10px] text-slate-400 truncate">
                    {mat.file?.name} • {formatBytes(mat.file?.size)}
                  </p>
                </div>

                {mat.file && (
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onPreviewFile(mat.file)}
                      className="flex-1 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-bold flex items-center justify-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" /> View Document
                    </button>
                    <button
                      type="button"
                      onClick={() => onSaveOffline(mat.file)}
                      className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {showMaterialModal && (
          <div className="fixed inset-0 z-40 bg-slate-900/60 flex items-center justify-center p-4">
            <form
              onSubmit={handleSaveMaterial}
              className="bg-white rounded-3xl p-5 w-full max-w-md space-y-3 shadow-xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-slate-900">
                  {editingMaterial ? 'Edit Document' : 'Upload Note / Exam PDF'}
                </h3>
                <button type="button" onClick={() => setShowMaterialModal(false)}>
                  <X className="w-4 h-4 text-slate-400" />
                </button>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Document Name
                </label>
                <input
                  type="text"
                  required
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  placeholder="e.g., Chapter 4 Quadratic Equations Notes"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Choose Batch Where To Upload
                </label>
                <select
                  value={selectedBatchId}
                  onChange={(e) => handleBatchSelectForMaterial(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  <option value="">All Students of Selected Class (No Specific Batch)</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.grade} • {c.subject})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Class</label>
                  <select
                    value={matGrade}
                    onChange={(e) => setMatGrade(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                  >
                    {CLASSES_1_TO_12.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Subject</label>
                  <select
                    value={matSubject}
                    onChange={(e) => setMatSubject(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                  >
                    {SUBJECTS_LIST.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {['Note', 'Exam PDF'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setMatCategory(cat)}
                    className={`py-2 rounded-xl text-xs font-bold border ${
                      matCategory === cat
                        ? 'bg-indigo-50 border-indigo-600 text-indigo-700'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  {editingMaterial ? 'Replace File (Optional)' : 'Select File (PDF, DOC, PPT, Video, Audio)'}
                </label>
                <input
                  type="file"
                  accept={ACCEPTED_FILE_TYPES}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    setMatFile(f || null);
                    if (f && !docTitle.trim()) {
                      setDocTitle(f.name.replace(/\.[^/.]+$/, ''));
                    }
                  }}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:bg-indigo-50 file:text-indigo-700 file:font-bold"
                />
              </div>

              {isUploading && (
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold text-indigo-600">
                    <span>Uploading to Cloud...</span>
                    <span>{uploadPct}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 transition-all duration-150"
                      style={{ width: `${uploadPct}%` }}
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isUploading}
                className="w-full py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold disabled:opacity-60"
              >
                {isUploading
                  ? 'Uploading...'
                  : editingMaterial
                  ? 'Save Changes'
                  : 'Publish Document'}
              </button>
            </form>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-extrabold text-slate-900">Assignments & Grading</h2>
          <p className="text-[11px] text-slate-500">Publish tasks & grade student submissions</p>
        </div>
        <button
          type="button"
          onClick={() => setShowAssignModal(true)}
          className="px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" /> Assign
        </button>
      </div>

      <div className="bg-white rounded-3xl p-4 border border-slate-200 space-y-3">
        <h3 className="text-xs font-extrabold text-slate-900">
          Student Submissions ({submissions.length})
        </h3>
        {submissions.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-4">No student submissions yet.</p>
        ) : (
          <div className="space-y-2.5">
            {submissions.map((sub) => (
              <div
                key={sub.id}
                className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-2"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-extrabold text-slate-900">{sub.assignmentTitle}</p>
                    <p className="text-[11px] text-slate-500">
                      By {sub.studentName} ({sub.grade})
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold ${
                      sub.status === 'graded'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {sub.status === 'graded'
                      ? `${sub.marks}/${sub.maxMarks || 100}`
                      : 'Needs Review'}
                  </span>
                </div>

                {sub.notes && <p className="text-[11px] text-slate-600">{sub.notes}</p>}

                <div className="flex items-center gap-2">
                  {sub.file && (
                    <button
                      type="button"
                      onClick={() => onPreviewFile(sub.file)}
                      className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-[11px] font-bold text-indigo-600 flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" /> View Work
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setGradingSub(sub);
                      setGradeMarks(sub.marks ?? '');
                      setGradeFeedback(sub.feedback ?? '');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-[11px] font-bold"
                  >
                    {sub.status === 'graded' ? 'Update Grade' : 'Grade Now'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-2">
        <h3 className="text-xs font-extrabold text-slate-700 px-1">Published Assignments</h3>
        {assignments.map((a) => (
          <div key={a.id} className="bg-white p-3.5 rounded-2xl border border-slate-200">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-bold text-indigo-600">
                {a.grade} • {a.subject}
              </span>
              <span className="text-[10px] text-slate-400">Max: {a.maxMarks} Marks</span>
            </div>
            <h4 className="text-xs font-extrabold text-slate-900 mt-1">{a.title}</h4>
            {a.description && <p className="text-[11px] text-slate-500 mt-0.5">{a.description}</p>}
          </div>
        ))}
      </div>

      {showAssignModal && (
        <div className="fixed inset-0 z-40 bg-slate-900/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateAssignment}
            className="bg-white rounded-3xl p-5 w-full max-w-md space-y-3 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900">Publish Assignment</h3>
              <button type="button" onClick={() => setShowAssignModal(false)}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
            <input
              type="text"
              required
              value={assignTitle}
              onChange={(e) => setAssignTitle(e.target.value)}
              placeholder="Assignment Title"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
            />
            <textarea
              rows={2}
              value={assignDesc}
              onChange={(e) => setAssignDesc(e.target.value)}
              placeholder="Instructions for students..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={assignGrade}
                onChange={(e) => setAssignGrade(e.target.value)}
                className="px-3 py-2.5 rounded-xl border border-slate-200 text-xs bg-white"
              >
                {CLASSES_1_TO_12.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                value={assignSubject}
                onChange={(e) => setAssignSubject(e.target.value)}
                className="px-3 py-2.5 rounded-xl border border-slate-200 text-xs bg-white"
              >
                {SUBJECTS_LIST.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                value={assignDue}
                onChange={(e) => setAssignDue(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <input
                type="number"
                value={assignMaxMarks}
                onChange={(e) => setAssignMaxMarks(e.target.value)}
                placeholder="Max Marks"
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold"
            >
              Publish Assignment
            </button>
          </form>
        </div>
      )}

      {gradingSub && (
        <div className="fixed inset-0 z-40 bg-slate-900/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleGradeSubmission}
            className="bg-white rounded-3xl p-5 w-full max-w-md space-y-3 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900">
                Grade: {gradingSub.studentName}
              </h3>
              <button type="button" onClick={() => setGradingSub(null)}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
            <input
              type="number"
              required
              min="0"
              max={gradingSub.maxMarks || 100}
              value={gradeMarks}
              onChange={(e) => setGradeMarks(e.target.value)}
              placeholder={`Marks (out of ${gradingSub.maxMarks || 100})`}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
            />
            <textarea
              rows={3}
              value={gradeFeedback}
              onChange={(e) => setGradeFeedback(e.target.value)}
              placeholder="Write personalized feedback..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold"
            >
              Save Grade & Notify Student
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// STUDENT SCREENS (ACADEMIC DASHBOARD, CLASS-WISE NOTES, TASKS & SUBMISSIONS)
// ============================================================================
function StudentScreens({
  userProfile,
  activeTab,
  setActiveTab,
  classes,
  materials,
  assignments,
  submissions,
  onPreviewFile,
  onSaveOffline,
  offlineIds,
  showToast,
}) {
  if (userProfile?.role !== 'student') {
    return (
      <div className="p-6 text-center space-y-3">
        <ShieldAlert className="w-12 h-12 text-rose-600 mx-auto" />
        <h2 className="text-base font-extrabold text-slate-900">Access Denied</h2>
        <p className="text-xs text-slate-500">
          Student Dashboard is restricted exclusively to Student accounts.
        </p>
      </div>
    );
  }

  const [subjectFilter, setSubjectFilter] = useState('All');
  const [submittingAssign, setSubmittingAssign] = useState(null);
  const [subNotes, setSubNotes] = useState('');
  const [subFile, setSubFile] = useState(null);
  const [subPct, setSubPct] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const studentGrade = userProfile.grade || 'Class 10';
  const classClasses = useMemo(
    () => classes.filter((c) => c.grade === studentGrade),
    [classes, studentGrade]
  );
  const classMaterials = useMemo(
    () => materials.filter((m) => m.grade === studentGrade),
    [materials, studentGrade]
  );
  const classAssignments = useMemo(
    () => assignments.filter((a) => a.grade === studentGrade),
    [assignments, studentGrade]
  );
  const mySubmissions = useMemo(
    () => submissions.filter((s) => s.studentId === userProfile.uid),
    [submissions, userProfile.uid]
  );

  const gradedList = mySubmissions.filter((s) => s.status === 'graded');
  const completionPct =
    classAssignments.length > 0
      ? Math.min(100, Math.round((mySubmissions.length / classAssignments.length) * 100))
      : 0;
  const avgScore =
    gradedList.length > 0
      ? Math.round(
          gradedList.reduce(
            (acc, cur) => acc + ((Number(cur.marks) || 0) / (Number(cur.maxMarks) || 100)) * 100,
            0
          ) / gradedList.length
        )
      : null;

  const handleSubmitHomework = async (e) => {
    e.preventDefault();
    if (!submittingAssign) return;
    setIsSubmitting(true);
    setSubPct(0);
    try {
      let filePayload = null;
      if (subFile) {
        filePayload = await uploadFileWithProgress(subFile, (p) => setSubPct(p));
      }
      await addDoc(colRef('submissions'), {
        assignmentId: submittingAssign.id,
        assignmentTitle: submittingAssign.title,
        maxMarks: submittingAssign.maxMarks || 100,
        studentId: userProfile.uid,
        studentName: userProfile.name,
        grade: studentGrade,
        notes: subNotes.trim(),
        file: filePayload,
        status: 'submitted',
        submittedAt: new Date().toISOString(),
      });
      setSubmittingAssign(null);
      setSubNotes('');
      setSubFile(null);
      showToast('Homework submitted to your teacher!');
    } catch (err) {
      showToast(err.message || 'Submission failed.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (activeTab === 'home') {
    return (
      <div className="space-y-4">
        <div className="bg-gradient-to-br from-indigo-600 to-violet-700 text-white rounded-3xl p-4 sm:p-5 shadow-md space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/20 text-[10px] font-bold">
                {studentGrade} Academic Portal
              </span>
              <h2 className="text-lg sm:text-xl font-extrabold mt-1">Hi, {userProfile.name}!</h2>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-amber-200" />
            </div>
          </div>

          <div className="bg-white/15 rounded-2xl p-3 space-y-1.5">
            <div className="flex justify-between text-[11px] font-bold">
              <span>Assignment Progress Tracker</span>
              <span>
                {mySubmissions.length}/{classAssignments.length} Completed ({completionPct}%)
              </span>
            </div>
            <div className="w-full h-2.5 bg-black/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-300 rounded-full transition-all duration-300"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-white/10 rounded-2xl p-2">
              <p className="text-base font-black">{classMaterials.length}</p>
              <p className="text-[10px] text-indigo-100">Notes & PDFs</p>
            </div>
            <div className="bg-white/10 rounded-2xl p-2">
              <p className="text-base font-black">{classAssignments.length}</p>
              <p className="text-[10px] text-indigo-100">Tasks</p>
            </div>
            <div className="bg-white/10 rounded-2xl p-2">
              <p className="text-base font-black text-emerald-200">
                {avgScore !== null ? `${avgScore}%` : '--'}
              </p>
              <p className="text-[10px] text-indigo-100">Avg Grade</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-4 border border-slate-200 space-y-2.5">
          <h3 className="text-xs font-extrabold text-slate-900">Recent Grades & Feedback</h3>
          {gradedList.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-3">
              No graded assignments yet. Submit your tasks to receive feedback!
            </p>
          ) : (
            gradedList.slice(0, 3).map((g) => (
              <div key={g.id} className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-100">
                <div className="flex justify-between items-center">
                  <p className="text-xs font-extrabold text-slate-900">{g.assignmentTitle}</p>
                  <span className="px-2 py-0.5 rounded-lg bg-emerald-600 text-white text-[10px] font-extrabold">
                    {g.marks}/{g.maxMarks || 100}
                  </span>
                </div>
                {g.feedback && <p className="text-[11px] text-slate-600 mt-1">{g.feedback}</p>}
              </div>
            ))
          )}
        </div>

        <div className="bg-white rounded-3xl p-4 border border-slate-200 space-y-2.5">
          <h3 className="text-xs font-extrabold text-slate-900">Your {studentGrade} Batches</h3>
          {classClasses.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-3">
              No batches listed for {studentGrade} yet.
            </p>
          ) : (
            classClasses.map((cls) => (
              <div
                key={cls.id}
                className="p-3 rounded-2xl bg-slate-50 flex items-center justify-between"
              >
                <div>
                  <p className="text-xs font-extrabold text-slate-900">{cls.name}</p>
                  <p className="text-[10px] text-slate-500">
                    {cls.subject} • Instructor: {cls.teacherName}
                  </p>
                </div>
                <span className="text-[10px] font-bold text-indigo-600">{cls.schedule}</span>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  if (activeTab === 'notes') {
    const filteredMaterials =
      subjectFilter === 'All'
        ? classMaterials
        : classMaterials.filter((m) => m.subject === subjectFilter);

    return (
      <div className="space-y-4">
        <div>
          <h2 className="text-base font-extrabold text-slate-900">{studentGrade} Study Hub</h2>
          <p className="text-[11px] text-slate-500">
            Download notes & Exam PDFs for offline reading
          </p>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {['All', ...SUBJECTS_LIST].map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => setSubjectFilter(sub)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold shrink-0 ${
                subjectFilter === sub
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-600'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>

        {filteredMaterials.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center space-y-2">
            <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-xs font-bold text-slate-600">
              No study notes available for {studentGrade} ({subjectFilter}) yet
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredMaterials.map((mat) => {
              const saved = mat.file && offlineIds.has(mat.file.name);
              return (
                <div
                  key={mat.id}
                  className="bg-white p-3.5 rounded-2xl border border-slate-200 space-y-2.5"
                >
                  <div className="flex flex-wrap gap-1">
                    <span
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold ${
                        mat.category === 'Exam PDF'
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-indigo-50 text-indigo-700'
                      }`}
                    >
                      {mat.category}
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700 text-[10px] font-bold">
                      {mat.subject}
                    </span>
                    {mat.batchName && (
                      <span className="px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                        {mat.batchName}
                      </span>
                    )}
                  </div>
                  <h3 className="text-xs sm:text-sm font-extrabold text-slate-900">{mat.title}</h3>
                  <p className="text-[10px] text-slate-400">
                    By {mat.teacherName} • {formatBytes(mat.file?.size)}
                  </p>
                  {mat.file && (
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onPreviewFile(mat.file)}
                        className="flex-1 py-2 rounded-xl bg-indigo-600 text-white text-[11px] font-bold flex items-center justify-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" /> Open
                      </button>
                      <button
                        type="button"
                        onClick={() => onSaveOffline(mat.file)}
                        className={`px-3 py-2 rounded-xl text-[11px] font-bold flex items-center gap-1 ${
                          saved
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        <Download className="w-3.5 h-3.5" />
                        {saved ? 'Saved' : 'Offline'}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-extrabold text-slate-900">{studentGrade} Assignments</h2>
        <p className="text-[11px] text-slate-500">Upload completed solutions & track grades</p>
      </div>

      {classAssignments.length === 0 ? (
        <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center space-y-2">
          <ClipboardList className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-xs font-bold text-slate-600">No assignments posted yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {classAssignments.map((assign) => {
            const existingSub = mySubmissions.find((s) => s.assignmentId === assign.id);
            return (
              <div
                key={assign.id}
                className="bg-white p-4 rounded-2xl border border-slate-200 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 text-[10px] font-extrabold">
                    {assign.subject}
                  </span>
                  {existingSub ? (
                    <span
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold ${
                        existingSub.status === 'graded'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {existingSub.status === 'graded'
                        ? `Graded: ${existingSub.marks}/${assign.maxMarks}`
                        : 'Submitted'}
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-slate-400">
                      {assign.dueDate ? `Due ${assign.dueDate}` : `${assign.maxMarks} Marks`}
                    </span>
                  )}
                </div>

                <h3 className="text-xs sm:text-sm font-extrabold text-slate-900">{assign.title}</h3>
                {assign.description && (
                  <p className="text-[11px] text-slate-500">{assign.description}</p>
                )}

                {existingSub?.feedback && (
                  <div className="p-2.5 rounded-xl bg-emerald-50 text-[11px] text-emerald-800">
                    <strong>Teacher Feedback:</strong> {existingSub.feedback}
                  </div>
                )}

                {!existingSub && (
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittingAssign(assign);
                      setSubNotes('');
                      setSubFile(null);
                    }}
                    className="w-full py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center justify-center gap-1"
                  >
                    <Upload className="w-3.5 h-3.5" /> Submit Homework
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {submittingAssign && (
        <div className="fixed inset-0 z-40 bg-slate-900/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitHomework}
            className="bg-white rounded-3xl p-5 w-full max-w-md space-y-3 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900">
                Submit: {submittingAssign.title}
              </h3>
              <button type="button" onClick={() => setSubmittingAssign(null)}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
            <textarea
              rows={3}
              value={subNotes}
              onChange={(e) => setSubNotes(e.target.value)}
              placeholder="Write your answer notes or comments..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <input
              type="file"
              accept={ACCEPTED_FILE_TYPES}
              onChange={(e) => setSubFile(e.target.files?.[0] || null)}
              className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:bg-indigo-50 file:text-indigo-700 file:font-bold"
            />
            {isSubmitting && (
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-600 transition-all"
                  style={{ width: `${subPct}%` }}
                />
              </div>
            )}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold"
            >
              {isSubmitting ? `Uploading (${subPct}%)...` : 'Send Submission'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// REAL-TIME CHAT SCREEN (EMOJIS, REACTIONS, EDIT MESSAGE, FILE UPLOAD)
// ============================================================================
function ChatScreen({ userProfile, contacts, messages, onPreviewFile, showToast }) {
  const [selectedContact, setSelectedContact] = useState(null);
  const [text, setText] = useState('');
  const [editingMsg, setEditingMsg] = useState(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [reactMenuId, setReactMenuId] = useState(null);
  const [uploadingChat, setUploadingChat] = useState(false);
  const [chatUploadPct, setChatUploadPct] = useState(0);
  const bottomRef = useRef(null);

  const threadMessages = useMemo(() => {
    if (!selectedContact) return [];
    return messages
      .filter(
        (m) =>
          (m.senderId === userProfile.uid && m.receiverId === selectedContact.uid) ||
          (m.senderId === selectedContact.uid && m.receiverId === userProfile.uid)
      )
      .sort((a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime());
  }, [messages, selectedContact, userProfile.uid]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [threadMessages.length]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!selectedContact || !text.trim()) return;
    const content = text.trim();
    setText('');
    setShowEmojiPicker(false);

    try {
      if (editingMsg) {
        await updateDoc(docRef('messages', editingMsg.id), {
          text: content,
          edited: true,
          updatedAt: new Date().toISOString(),
        });
        setEditingMsg(null);
      } else {
        await addDoc(colRef('messages'), {
          senderId: userProfile.uid,
          senderName: userProfile.name,
          receiverId: selectedContact.uid,
          receiverName: selectedContact.name,
          text: content,
          reactions: {},
          createdAt: new Date().toISOString(),
        });
      }
    } catch (err) {
      showToast(err.message || 'Failed to send message.', 'error');
    }
  };

  const handleChatFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !selectedContact) return;
    setUploadingChat(true);
    setChatUploadPct(0);
    try {
      const uploaded = await uploadFileWithProgress(file, (p) => setChatUploadPct(p));
      await addDoc(colRef('messages'), {
        senderId: userProfile.uid,
        senderName: userProfile.name,
        receiverId: selectedContact.uid,
        receiverName: selectedContact.name,
        text: '',
        file: uploaded,
        reactions: {},
        createdAt: new Date().toISOString(),
      });
    } catch (err) {
      showToast(err.message || 'Attachment upload failed.', 'error');
    } finally {
      setUploadingChat(false);
    }
  };

  const handleToggleReaction = async (msg, emoji) => {
    setReactMenuId(null);
    const currentReactions = { ...(msg.reactions || {}) };
    const users = Array.isArray(currentReactions[emoji]) ? [...currentReactions[emoji]] : [];
    const idx = users.indexOf(userProfile.uid);
    if (idx >= 0) {
      users.splice(idx, 1);
    } else {
      users.push(userProfile.uid);
    }
    if (users.length === 0) {
      delete currentReactions[emoji];
    } else {
      currentReactions[emoji] = users;
    }
    try {
      await updateDoc(docRef('messages', msg.id), { reactions: currentReactions });
    } catch {
      // Ignore transient error
    }
  };

  if (!selectedContact) {
    return (
      <div className="space-y-3">
        <div>
          <h2 className="text-base font-extrabold text-slate-900">Direct Messages</h2>
          <p className="text-[11px] text-slate-500">
            {userProfile.role === 'teacher'
              ? 'Chat with your students & review shared documents'
              : 'Chat directly with your instructors & share doubts'}
          </p>
        </div>

        {contacts.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center space-y-2">
            <MessageSquare className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-xs font-bold text-slate-600">No contacts available yet</p>
            <p className="text-[11px] text-slate-400">
              {userProfile.role === 'teacher'
                ? 'Students will appear here once they create an account.'
                : 'Teachers will appear here once registered.'}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {contacts.map((c) => (
              <button
                key={c.uid}
                type="button"
                onClick={() => setSelectedContact(c)}
                className="w-full bg-white p-3.5 rounded-2xl border border-slate-200 hover:border-indigo-400 flex items-center justify-between text-left transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-indigo-600 text-white font-extrabold text-xs flex items-center justify-center">
                    {c.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-slate-900">{c.name}</p>
                    <p className="text-[10px] text-slate-500">
                      {c.role === 'teacher' ? c.coachingName || 'Instructor' : c.grade}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-14.5rem)] min-h-[420px] bg-white rounded-3xl border border-slate-200 overflow-hidden">
      <div className="px-3.5 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => {
            setSelectedContact(null);
            setEditingMsg(null);
          }}
          className="p-1.5 rounded-xl hover:bg-slate-200 text-slate-600"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center">
          {selectedContact.name?.[0]?.toUpperCase() || 'U'}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-extrabold text-slate-900 truncate">{selectedContact.name}</p>
          <p className="text-[10px] text-slate-500 truncate">
            {selectedContact.role === 'teacher'
              ? selectedContact.coachingName || 'Instructor'
              : selectedContact.grade}
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-slate-50/60">
        {threadMessages.length === 0 && (
          <p className="text-center text-[11px] text-slate-400 py-8">
            Say hello to {selectedContact.name}! You can send text, emojis, or documents.
          </p>
        )}

        {threadMessages.map((msg) => {
          const isMine = msg.senderId === userProfile.uid;
          const reactionEntries = Object.entries(msg.reactions || {}).filter(
            (entry): entry is [string, unknown[]] =>
              Array.isArray(entry[1]) && entry[1].length > 0
          );

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs shadow-2xs relative ${
                  isMine
                    ? 'bg-indigo-600 text-white rounded-br-sm'
                    : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm'
                }`}
              >
                {msg.file && (
                  <button
                    type="button"
                    onClick={() => onPreviewFile(msg.file)}
                    className={`w-full mb-1.5 p-2 rounded-xl flex items-center gap-2 text-left ${
                      isMine ? 'bg-indigo-700/80 text-white' : 'bg-slate-100 text-slate-800'
                    }`}
                  >
                    <FileText className="w-4 h-4 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-bold truncate">{msg.file.name}</p>
                      <p className="text-[9px] opacity-75">
                        {formatBytes(msg.file.size)} • Tap to preview
                      </p>
                    </div>
                  </button>
                )}

                {msg.text && <p className="whitespace-pre-wrap break-words">{msg.text}</p>}

                <div
                  className={`flex items-center justify-end gap-1.5 mt-1 text-[9px] ${
                    isMine ? 'text-indigo-200' : 'text-slate-400'
                  }`}
                >
                  {msg.edited && <span>(edited)</span>}
                  <span>{formatTime(msg.createdAt)}</span>
                  <button
                    type="button"
                    onClick={() => setReactMenuId(reactMenuId === msg.id ? null : msg.id)}
                    className="hover:opacity-100 opacity-80"
                    title="React"
                  >
                    <Smile className="w-3 h-3" />
                  </button>
                  {isMine && msg.text && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingMsg(msg);
                        setText(msg.text);
                      }}
                      className="hover:opacity-100 opacity-80"
                      title="Edit message"
                    >
                      <Edit3 className="w-3 h-3" />
                    </button>
                  )}
                </div>

                {reactMenuId === msg.id && (
                  <div className="mt-1.5 flex items-center gap-1 bg-white border border-slate-200 rounded-full px-2 py-1 shadow-md">
                    {REACTION_EMOJIS.map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => handleToggleReaction(msg, em)}
                        className="text-sm hover:scale-125 transition-transform px-0.5"
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {reactionEntries.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-1">
                  {reactionEntries.map(([em, users]) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => handleToggleReaction(msg, em)}
                      className="px-1.5 py-0.5 rounded-full bg-white border border-slate-200 text-[10px] font-bold text-slate-700 shadow-2xs"
                    >
                      {em} {users.length}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {editingMsg && (
        <div className="px-3 py-1.5 bg-amber-50 border-t border-amber-200 flex items-center justify-between text-[11px] text-amber-800">
          <span>Editing message...</span>
          <button
            type="button"
            onClick={() => {
              setEditingMsg(null);
              setText('');
            }}
            className="font-bold"
          >
            Cancel
          </button>
        </div>
      )}

      {uploadingChat && (
        <div className="px-3 py-1.5 bg-indigo-50 text-[10px] font-bold text-indigo-700">
          Uploading file ({chatUploadPct}%)...
        </div>
      )}

      {showEmojiPicker && (
        <div className="px-3 py-2 bg-slate-50 border-t border-slate-200 flex flex-wrap gap-1.5">
          {QUICK_EMOJIS.map((em) => (
            <button
              key={em}
              type="button"
              onClick={() => setText((prev) => prev + em)}
              className="text-base hover:scale-110 transition-transform"
            >
              {em}
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={handleSend}
        className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-1.5"
      >
        <label className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 cursor-pointer">
          <Paperclip className="w-4 h-4" />
          <input
            type="file"
            accept={ACCEPTED_FILE_TYPES}
            onChange={handleChatFile}
            className="hidden"
          />
        </label>
        <button
          type="button"
          onClick={() => setShowEmojiPicker((prev) => !prev)}
          className="p-2 rounded-xl hover:bg-slate-100 text-slate-500"
        >
          <Smile className="w-4 h-4" />
        </button>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 px-3 py-2 rounded-xl bg-slate-100 text-xs focus:outline-none"
        />
        <button
          type="submit"
          className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}

// ============================================================================
// USER PROFILE & OFFLINE DOWNLOADS VAULT SCREEN
// ============================================================================
function ProfileScreen({
  userProfile,
  offlineFiles,
  onPreviewFile,
  onRemoveOffline,
  onSignOut,
  showToast,
}) {
  const [name, setName] = useState(userProfile.name || '');
  const [grade, setGrade] = useState(userProfile.grade || 'Class 10');
  const [coachingName, setCoachingName] = useState(userProfile.coachingName || '');
  const [phone, setPhone] = useState(userProfile.phone || '');
  const [bio, setBio] = useState(userProfile.bio || '');
  const [saving, setSaving] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const updates = {
        name: name.trim(),
        phone: phone.trim(),
        bio: bio.trim(),
        ...(userProfile.role === 'student'
          ? { grade }
          : { coachingName: coachingName.trim() }),
      };
      await updateDoc(docRef('users', userProfile.uid), updates);
      showToast('Profile updated successfully!');
    } catch (err) {
      showToast(err.message || 'Failed to update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white font-black text-xl flex items-center justify-center">
            {userProfile.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-900">{userProfile.name}</h2>
            <p className="text-xs text-slate-500">{userProfile.email}</p>
            <span className="inline-block mt-1 px-2 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 text-[10px] font-extrabold uppercase">
              {userProfile.role === 'teacher' ? 'Teacher Account' : `${userProfile.grade} Student`}
            </span>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
            />
          </div>

          {userProfile.role === 'student' ? (
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Class (1–12)</label>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-white"
              >
                {CLASSES_1_TO_12.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Coaching / Institute Name
              </label>
              <input
                type="text"
                value={coachingName}
                onChange={(e) => setCoachingName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>
          )}

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Phone Number</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">About / Bio</label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Write a short bio..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold"
          >
            {saving ? 'Saving...' : 'Save Profile Changes'}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-3xl p-4 border border-slate-200 space-y-2.5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xs font-extrabold text-slate-900">
              Offline Downloads ({offlineFiles.length})
            </h3>
            <p className="text-[10px] text-slate-400">Stored in Download/TutBuddy for offline access</p>
          </div>
          <FolderOpen className="w-4 h-4 text-indigo-600" />
        </div>

        {offlineFiles.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-3">
            No offline files saved yet. Tap Offline/Save on any study note or PDF.
          </p>
        ) : (
          <div className="space-y-2">
            {offlineFiles.map((f) => (
              <div
                key={f.name}
                className="p-2.5 rounded-2xl bg-slate-50 flex items-center justify-between gap-2"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-slate-900 truncate">{f.name}</p>
                  <p className="text-[10px] text-slate-400">{formatBytes(f.size)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onPreviewFile(f)}
                  className="px-2.5 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 text-[10px] font-bold"
                >
                  Open
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveOffline(f.name)}
                  className="p-1.5 rounded-xl text-rose-500 hover:bg-rose-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onSignOut}
        className="w-full py-3 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-extrabold flex items-center justify-center gap-1.5 border border-rose-200"
      >
        <LogOut className="w-4 h-4" /> Sign Out
      </button>

      <p className="text-center text-[10px] font-bold text-slate-400">
        TutBuddy Android App • Build {APP_VERSION}
      </p>
    </div>
  );
}

// ============================================================================
// MAIN APPLICATION SHELL (RESPONSIVE ANDROID APP + FIREBASE REAL-TIME SYNC)
// ============================================================================
export function App() {
  const [initializing, setInitializing] = useState(true);
  const [userProfile, setUserProfile] = useState(() => {
    try {
      const cached = localStorage.getItem('tutbuddy_user_profile');
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });

  const [authMode, setAuthMode] = useState('signin');
  const [authRole, setAuthRole] = useState('student');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authGrade, setAuthGrade] = useState('Class 10');
  const [authCoachingName, setAuthCoachingName] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState('home');
  const [previewFile, setPreviewFile] = useState(null);
  const [showNotifDrawer, setShowNotifDrawer] = useState(false);
  const [toast, setToast] = useState(null);
  const [dbError, setDbError] = useState('');

  const [usersList, setUsersList] = useState([]);
  const [classes, setClasses] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [messages, setMessages] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const [offlineFiles, setOfflineFiles] = useState(() => {
    try {
      const saved = localStorage.getItem('tutbuddy_offline_files');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    const safetyTimer = setTimeout(() => setInitializing(false), 2500);
    let unsubProfile = null;

    const unsubAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      clearTimeout(safetyTimer);
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }

      if (!firebaseUser) {
        setUserProfile(null);
        localStorage.removeItem('tutbuddy_user_profile');
        setInitializing(false);
        return;
      }

      unsubProfile = onSnapshot(
        docRef('users', firebaseUser.uid),
        (snap) => {
          if (snap.exists()) {
            const data = { uid: firebaseUser.uid, ...snap.data() };
            setUserProfile(data);
            localStorage.setItem('tutbuddy_user_profile', JSON.stringify(data));
          }
          setInitializing(false);
        },
        (err) => {
          setDbError(err.message);
          setInitializing(false);
        }
      );
    });

    return () => {
      clearTimeout(safetyTimer);
      unsubAuth();
      if (unsubProfile) unsubProfile();
    };
  }, []);

  useEffect(() => {
    if (!userProfile?.uid) return;

    const onErr = (err) => {
      if (err?.code === 'permission-denied') {
        setDbError('Firestore permission denied. Please publish your Firestore Security Rules.');
      }
    };

    const unsubs = [
      onSnapshot(
        colRef('users'),
        (s) => setUsersList(s.docs.map((d) => ({ uid: d.id, ...d.data() }))),
        onErr
      ),
      onSnapshot(
        colRef('classes'),
        (s) => setClasses(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
        onErr
      ),
      onSnapshot(
        colRef('materials'),
        (s) => setMaterials(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
        onErr
      ),
      onSnapshot(
        colRef('assignments'),
        (s) => setAssignments(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
        onErr
      ),
      onSnapshot(
        colRef('submissions'),
        (s) => setSubmissions(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
        onErr
      ),
      onSnapshot(
        colRef('messages'),
        (s) => setMessages(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
        onErr
      ),
      onSnapshot(
        colRef('notifications'),
        (s) => setNotifications(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
        onErr
      ),
    ];

    return () => unsubs.forEach((u) => u());
  }, [userProfile?.uid]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    const cleanEmail = authEmail.trim().toLowerCase();

    try {
      if (authMode === 'signup') {
        if (!authName.trim()) {
          throw new Error('Please enter your full name.');
        }
        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, authPassword);
        const profileData = {
          uid: cred.user.uid,
          name: authName.trim(),
          email: cleanEmail,
          role: authRole,
          ...(authRole === 'student'
            ? { grade: authGrade }
            : { coachingName: authCoachingName.trim() }),
          createdAt: new Date().toISOString(),
        };
        await setDoc(docRef('users', cred.user.uid), profileData);
        setUserProfile(profileData);
        localStorage.setItem('tutbuddy_user_profile', JSON.stringify(profileData));
        setActiveTab('home');
      } else {
        const cred = await signInWithEmailAndPassword(auth, cleanEmail, authPassword);
        const snap = await getDoc(docRef('users', cred.user.uid));
        if (!snap.exists()) {
          await signOut(auth);
          setUserProfile(null);
          localStorage.removeItem('tutbuddy_user_profile');
          throw new Error('No registered account found. Please create an account first.');
        }
        const profileData = { uid: cred.user.uid, ...snap.data() };
        setUserProfile(profileData);
        localStorage.setItem('tutbuddy_user_profile', JSON.stringify(profileData));
        setActiveTab('home');
      }
    } catch (err) {
      setAuthError(err.message || 'Authentication failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch {
      // Ignore
    }
    localStorage.removeItem('tutbuddy_user_profile');
    setUserProfile(null);
    setActiveTab('home');
  };

  const handleSaveOffline = (file) => {
    if (!file) return;
    try {
      const a = document.createElement('a');
      a.href = file.url;
      a.download = file.name || 'tutbuddy-note';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      setOfflineFiles((prev) => {
        const filtered = prev.filter((item) => item.name !== file.name);
        const next = [file, ...filtered].slice(0, 15);
        localStorage.setItem('tutbuddy_offline_files', JSON.stringify(next));
        return next;
      });
      showToast(`Saved "${file.name}" for offline access!`);
    } catch {
      showToast('Saved to device Downloads folder.');
    }
  };

  const handleRemoveOffline = (fileName) => {
    setOfflineFiles((prev) => {
      const next = prev.filter((f) => f.name !== fileName);
      localStorage.setItem('tutbuddy_offline_files', JSON.stringify(next));
      return next;
    });
    showToast('Removed from offline storage.');
  };

  const offlineIds = useMemo(
    () => new Set(offlineFiles.map((f) => f.name)),
    [offlineFiles]
  );

  const myNotifications = useMemo(() => {
    if (!userProfile) return [];
    return notifications
      .filter((n) => {
        if (n.targetUserId) return n.targetUserId === userProfile.uid;
        if (userProfile.role === 'student' && n.grade) return n.grade === userProfile.grade;
        return true;
      })
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  }, [notifications, userProfile]);

  const unreadCount = useMemo(
    () =>
      myNotifications.filter((n) => !(Array.isArray(n.readBy) && n.readBy.includes(userProfile?.uid)))
        .length,
    [myNotifications, userProfile?.uid]
  );

  const handleMarkNotificationsRead = async () => {
    if (!userProfile?.uid) return;
    for (const n of myNotifications) {
      if (!(Array.isArray(n.readBy) && n.readBy.includes(userProfile.uid))) {
        try {
          await updateDoc(docRef('notifications', n.id), {
            readBy: arrayUnion(userProfile.uid),
          });
        } catch {
          // Ignore
        }
      }
    }
  };

  const students = useMemo(
    () => usersList.filter((u) => u.role === 'student'),
    [usersList]
  );
  const teachers = useMemo(
    () => usersList.filter((u) => u.role === 'teacher'),
    [usersList]
  );

  if (initializing) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="text-center space-y-2 flex flex-col items-center">
          <TutBuddyLogo size="lg" />
          <Loader2 className="w-6 h-6 animate-spin text-indigo-600 mt-2" />
          <p className="text-xs font-bold text-slate-600">Loading TutBuddy {APP_VERSION}...</p>
        </div>
      </div>
    );
  }

  if (!userProfile) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <AuthScreen
          authMode={authMode}
          setAuthMode={setAuthMode}
          authRole={authRole}
          setAuthRole={setAuthRole}
          authName={authName}
          setAuthName={setAuthName}
          authEmail={authEmail}
          setAuthEmail={setAuthEmail}
          authPassword={authPassword}
          setAuthPassword={setAuthPassword}
          authGrade={authGrade}
          setAuthGrade={setAuthGrade}
          authCoachingName={authCoachingName}
          setAuthCoachingName={setAuthCoachingName}
          authError={authError}
          setAuthError={setAuthError}
          authLoading={authLoading}
          handleAuthSubmit={handleAuthSubmit}
        />
      </div>
    );
  }

  const navItems =
    userProfile.role === 'teacher'
      ? [
          { id: 'home', label: 'Home', icon: Home },
          { id: 'classes', label: 'Classes', icon: Users },
          { id: 'notes', label: 'Notes', icon: BookOpen },
          { id: 'assignments', label: 'Tasks', icon: ClipboardList },
          { id: 'chat', label: 'Chat', icon: MessageSquare },
          { id: 'profile', label: 'Profile', icon: User },
        ]
      : [
          { id: 'home', label: 'Home', icon: Home },
          { id: 'notes', label: 'Notes', icon: BookOpen },
          { id: 'assignments', label: 'Tasks', icon: ClipboardList },
          { id: 'chat', label: 'Chat', icon: MessageSquare },
          { id: 'profile', label: 'Profile', icon: User },
        ];

  return (
    <div className="min-h-screen bg-slate-200/80 flex justify-center sm:p-4">
      <div className="w-full max-w-2xl lg:max-w-4xl bg-slate-50 sm:rounded-[2rem] sm:border sm:border-slate-300 shadow-xl flex flex-col min-h-screen sm:min-h-[calc(100vh-2rem)] overflow-hidden relative">
        <header className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-2.5 min-w-0">
            <TutBuddyLogo size="sm" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="text-sm sm:text-base font-extrabold text-slate-900 truncate">
                  {userProfile.name}
                </h1>
                <span className="px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[9px] font-black uppercase">
                  BETA
                </span>
              </div>
              <p className="text-[11px] font-semibold text-indigo-600 truncate">
                {userProfile.role === 'teacher'
                  ? userProfile.coachingName || 'Coaching Center'
                  : userProfile.grade}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setShowNotifDrawer((prev) => !prev);
                handleMarkNotificationsRead();
              }}
              className="relative p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white text-[9px] font-extrabold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        </header>

        {dbError && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-[11px] text-amber-800 flex items-center justify-between gap-2">
            <span>{dbError}</span>
            <button type="button" onClick={() => setDbError('')} className="font-bold">
              Dismiss
            </button>
          </div>
        )}

        {showNotifDrawer && (
          <div className="bg-white border-b border-slate-200 px-4 py-3 space-y-2 shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-900">Notifications</span>
              <button type="button" onClick={() => setShowNotifDrawer(false)}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
            {myNotifications.length === 0 ? (
              <p className="text-xs text-slate-400 py-2">No notifications yet.</p>
            ) : (
              <div className="max-h-48 overflow-y-auto space-y-1.5">
                {myNotifications.slice(0, 10).map((n) => (
                  <div key={n.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                    <p className="text-xs font-bold text-slate-900">{n.title}</p>
                    <p className="text-[11px] text-slate-600">{n.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {toast && (
          <div
            className={`mx-4 mt-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold shadow-md ${
              toast.type === 'error'
                ? 'bg-rose-600 text-white'
                : 'bg-slate-900 text-white'
            }`}
          >
            {toast.message}
          </div>
        )}

        <main className="flex-1 p-3 sm:p-5 overflow-y-auto pb-24">
          {activeTab === 'chat' ? (
            <ChatScreen
              userProfile={userProfile}
              contacts={userProfile.role === 'teacher' ? students : teachers}
              messages={messages}
              onPreviewFile={setPreviewFile}
              showToast={showToast}
            />
          ) : activeTab === 'profile' ? (
            <ProfileScreen
              userProfile={userProfile}
              offlineFiles={offlineFiles}
              onPreviewFile={setPreviewFile}
              onRemoveOffline={handleRemoveOffline}
              onSignOut={handleSignOut}
              showToast={showToast}
            />
          ) : userProfile.role === 'teacher' ? (
            <TeacherScreens
              userProfile={userProfile}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              classes={classes}
              students={students}
              materials={materials}
              assignments={assignments}
              submissions={submissions}
              onPreviewFile={setPreviewFile}
              onSaveOffline={handleSaveOffline}
              offlineIds={offlineIds}
              showToast={showToast}
            />
          ) : (
            <StudentScreens
              userProfile={userProfile}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              classes={classes}
              materials={materials}
              assignments={assignments}
              submissions={submissions}
              onPreviewFile={setPreviewFile}
              onSaveOffline={handleSaveOffline}
              offlineIds={offlineIds}
              showToast={showToast}
            />
          )}
        </main>

        <nav className="bg-white border-t border-slate-200 px-2 py-2 flex items-center justify-around sticky bottom-0 z-30">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded-xl transition-colors ${
                  active ? 'text-indigo-600 bg-indigo-50' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-[10px] font-bold">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {previewFile && (
        <FilePreviewModal
          file={previewFile}
          onClose={() => setPreviewFile(null)}
          onSaveOffline={handleSaveOffline}
          isSavedOffline={offlineIds.has(previewFile.name)}
        />
      )}
    </div>
  );
}

export default App;