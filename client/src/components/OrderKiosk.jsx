import { useState, useEffect, useRef } from 'react';
import VapiSDK from '@vapi-ai/web';
import { AlertTriangle, CheckCircle2, Mic, Phone, User, Bot } from 'lucide-react';

const Vapi = VapiSDK.default ?? VapiSDK;
const VAPI_PUBLIC_KEY = import.meta.env.VITE_VAPI_PUBLIC_KEY;
const ASSISTANT_ID = '3b33be21-17cc-4dc9-afa0-f65ba0c37fd3';
const API_URL = import.meta.env.VITE_API_URL;

export default function OrderKiosk({ userPhone = '', userName = '' }) {
  const [status, setStatus] = useState('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [transcript, setTranscript] = useState([]);
  const [volume, setVolume] = useState(0);
  const [menu, setMenu] = useState([]);
  const vapiRef = useRef(null);
  const callStartedRef = useRef(false);
  const transcriptEndRef = useRef(null);

  useEffect(() => {
    fetch(`${API_URL}/api/menu/available`).then(r => r.json()).then(d => setMenu(d.menu || [])).catch(() => {});
  }, []);

  useEffect(() => { transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [transcript]);

  const patchPhone = async (phone) => {
    if (!phone) return;
    try {
      await new Promise(r => setTimeout(r, 3000));
      await fetch(`${API_URL}/api/orders/patch-phone`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      });
    } catch { /* silent */ }
  };

  const startCall = async () => {
    setStatus('connecting'); setTranscript([]); setErrorMsg('');
    callStartedRef.current = false;
    const vapi = new Vapi(VAPI_PUBLIC_KEY);
    vapiRef.current = vapi;
    vapi.on('call-start', () => { callStartedRef.current = true; setStatus('active'); });
    vapi.on('call-end', () => {
      if (callStartedRef.current) { setStatus('ended'); patchPhone(userPhone); }
      else setStatus('idle');
      vapiRef.current = null;
    });
    vapi.on('volume-level', v => setVolume(v));
    vapi.on('message', msg => {
      if (msg.type === 'transcript' && msg.transcriptType === 'final')
        setTranscript(p => [...p, { role: msg.role, text: msg.transcript }]);
    });
    vapi.on('error', err => {
      const m = err?.message || err?.error?.message || '';
      if (m.toLowerCase().includes('meeting') || m.toLowerCase().includes('ejection')) return;
      if (!callStartedRef.current) { setErrorMsg(m || 'Could not connect. Check microphone permissions.'); setStatus('error'); }
      vapiRef.current = null;
    });
    try {
      await vapi.start(ASSISTANT_ID, { backgroundDenoisingEnabled: false, variableValues: { customerPhone: userPhone || 'not provided', customerName: userName || 'Guest' } });
    } catch (err) {
      const m = err?.message || '';
      if (!m.toLowerCase().includes('meeting')) { setErrorMsg('Could not start call. Allow microphone access and try again.'); setStatus('error'); }
    }
  };

  const endCall = () => { vapiRef.current?.stop(); if (callStartedRef.current) { setStatus('ended'); patchPhone(userPhone); } else setStatus('idle'); };
  const reset = () => { setStatus('idle'); setTranscript([]); setVolume(0); setErrorMsg(''); callStartedRef.current = false; };
  const pulseSize = status === 'active' ? 1 + volume * 0.5 : 1;

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="font-playfair text-4xl font-bold text-gray-900 mb-2">AI Voice Ordering</h1>
        <p className="text-gray-500">Speak your order — our AI will take care of the rest</p>
        {userPhone && (
          <div className="inline-flex items-center gap-2 mt-3 px-4 py-2 bg-orange-50 border border-orange-200 rounded-full text-sm text-orange-700">
            <Phone className="w-4 h-4" aria-hidden="true" />
            <span>
              Ordering as <strong>{userName || 'Guest'}</strong> · {userPhone}
            </span>
          </div>
        )}
      </div>

      {/* Today's Menu */}
      {status === 'idle' && menu.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-6">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Today's Menu</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {menu.map(item => (
              <div key={item._id} className="flex items-center justify-between px-3 py-2 bg-orange-50 rounded-xl border border-orange-100">
                <span className="text-sm font-medium text-gray-700 truncate mr-2">{item.name}</span>
                <span className="text-sm font-bold text-orange-500 flex-shrink-0">₹{item.price}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Card */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-lg p-8 text-center">
        {/* IDLE */}
        {status === 'idle' && (
          <div className="flex flex-col items-center gap-5">
            <div className="w-24 h-24 bg-orange-100 rounded-full flex items-center justify-center">
              <Mic className="w-12 h-12 text-orange-600" aria-hidden="true" />
            </div>
            <p className="text-gray-500 text-sm">Tap the button below and speak your order</p>
            <button id="start-order-btn" onClick={startCall}
              className="flex items-center gap-3 px-8 py-4 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-full shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all text-lg">
              <Mic className="w-5 h-5" aria-hidden="true" />
              Start Voice Order
            </button>
          </div>
        )}

        {/* CONNECTING */}
        {status === 'connecting' && (
          <div className="flex flex-col items-center gap-4 py-6">
            <div className="w-12 h-12 border-4 border-orange-100 border-t-orange-500 rounded-full spin-anim" />
            <p className="text-gray-500 font-medium">Connecting to AI assistant...</p>
          </div>
        )}

        {/* ACTIVE */}
        {status === 'active' && (
          <div className="flex flex-col items-center gap-5">
            <div className="relative flex items-center justify-center">
              <div className="kiosk-orb" style={{ transform: `scale(${pulseSize})` }} />
              <Mic className="absolute w-10 h-10 text-orange-600" aria-hidden="true" />
            </div>
            <p className="text-orange-600 font-bold text-lg animate-pulse-slow">AI is listening...</p>
            {transcript.length > 0 && (
              <div className="w-full max-h-48 overflow-y-auto space-y-2 text-left bg-gray-50 rounded-2xl p-4">
                {transcript.slice(-6).map((msg, i) => (
                  <div key={`t-${i}-${msg.role}`} className={`flex gap-2 text-sm ${msg.role === 'assistant' ? 'text-orange-700' : 'text-gray-700'}`}>
                    <span className="flex-shrink-0 mt-0.5" aria-hidden="true">
                      {msg.role === 'assistant'
                        ? <Bot className="w-4 h-4" />
                        : <User className="w-4 h-4" />}
                    </span>
                    <span>{msg.text}</span>
                  </div>
                ))}
                <div ref={transcriptEndRef} />
              </div>
            )}
            <button id="end-call-btn" onClick={endCall}
              className="px-6 py-2.5 border-2 border-red-300 text-red-500 font-semibold rounded-full hover:bg-red-50 transition-all">
              End Call
            </button>
          </div>
        )}

        {/* ENDED */}
        {status === 'ended' && (
          <div className="flex flex-col items-center gap-4">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-10 h-10 text-green-600" aria-hidden="true" />
            </div>
            <h2 className="font-playfair text-3xl font-bold text-gray-900">Order Placed!</h2>
            <p className="text-gray-500">Your order is being prepared. Sit tight!</p>
            <button id="place-another-btn" onClick={reset}
              className="px-8 py-3 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-full shadow hover:shadow-lg transition-all">
              Place Another Order
            </button>
            {transcript.length > 0 && (
              <div className="w-full mt-2 max-h-48 overflow-y-auto space-y-2 text-left bg-gray-50 rounded-2xl p-4">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Call Summary</p>
                {transcript.map((msg, i) => (
                  <div key={`s-${i}-${msg.role}`} className={`flex gap-2 text-sm ${msg.role === 'assistant' ? 'text-orange-700' : 'text-gray-700'}`}>
                    <span className="mt-0.5" aria-hidden="true">
                      {msg.role === 'assistant'
                        ? <Bot className="w-4 h-4" />
                        : <User className="w-4 h-4" />}
                    </span>
                    <span>{msg.text}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ERROR */}
        {status === 'error' && (
          <div className="flex flex-col items-center gap-4 py-4">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-8 h-8 text-red-600" aria-hidden="true" />
            </div>
            <p className="text-red-600 font-medium text-sm max-w-xs">{errorMsg}</p>
            <button id="retry-btn" onClick={reset}
              className="px-8 py-3 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-full shadow transition-all">
              Try Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
