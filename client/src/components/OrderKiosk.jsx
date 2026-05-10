import { useState, useEffect, useRef } from 'react';
import VapiSDK from '@vapi-ai/web';

// Fix for Vite ESM/CJS mismatch — Vapi class may be nested under .default
const Vapi = VapiSDK.default ?? VapiSDK;


const VAPI_PUBLIC_KEY = import.meta.env.VITE_VAPI_PUBLIC_KEY;
const ASSISTANT_ID = 'c9fca553-4c83-4ba8-b9d4-4d6f61fd2f10';
const API_URL = import.meta.env.VITE_API_URL;

export default function OrderKiosk() {
  const [status, setStatus] = useState('idle'); // idle | connecting | active | ended
  const [transcript, setTranscript] = useState([]);
  const [volume, setVolume] = useState(0);
  const [menu, setMenu] = useState([]);
  const vapiRef = useRef(null);
  const transcriptEndRef = useRef(null);

  useEffect(() => {
    fetch(`${API_URL}/api/menu/available`)
      .then(r => r.json())
      .then(d => setMenu(d.menu || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcript]);

  const startCall = async () => {
    setStatus('connecting');
    setTranscript([]);

    const vapi = new Vapi(VAPI_PUBLIC_KEY);
    vapiRef.current = vapi;

    vapi.on('call-start', () => setStatus('active'));
    vapi.on('call-end', () => {
      setStatus('ended');
      vapiRef.current = null;
    });
    vapi.on('volume-level', (v) => setVolume(v));
    vapi.on('message', (msg) => {
      if (msg.type === 'transcript' && msg.transcriptType === 'final') {
        setTranscript(prev => [...prev, { role: msg.role, text: msg.transcript }]);
      }
    });
    vapi.on('error', () => setStatus('ended'));

    try {
      await vapi.start(ASSISTANT_ID);
    } catch {
      setStatus('idle');
    }
  };

  const endCall = () => {
    vapiRef.current?.stop();
    setStatus('ended');
  };

  const reset = () => {
    setStatus('idle');
    setTranscript([]);
    setVolume(0);
  };

  const pulseSize = status === 'active' ? 1 + volume * 0.5 : 1;

  return (
    <div className="kiosk-wrapper">
      {/* Header */}
      <div className="kiosk-header">
        <div className="kiosk-logo">🍽️</div>
        <h1 className="kiosk-title">Aanandham Restaurant</h1>
        <p className="kiosk-subtitle">AI Voice Ordering</p>
      </div>

      {/* Menu Preview */}
      {status === 'idle' && menu.length > 0 && (
        <div className="kiosk-menu">
          <p className="kiosk-menu-label">Today's Menu</p>
          <div className="kiosk-menu-grid">
            {menu.map((item) => (
              <div key={item._id} className="kiosk-menu-item">
                <span className="kiosk-item-name">{item.name}</span>
                <span className="kiosk-item-price">₹{item.price}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Call Area */}
      <div className="kiosk-main">

        {/* IDLE */}
        {status === 'idle' && (
          <div className="kiosk-cta">
            <p className="kiosk-hint">Tap the button and speak your order</p>
            <button className="kiosk-call-btn" onClick={startCall}>
              <span className="kiosk-mic-icon">🎙️</span>
              <span>Start Order</span>
            </button>
          </div>
        )}

        {/* CONNECTING */}
        {status === 'connecting' && (
          <div className="kiosk-connecting">
            <div className="kiosk-spinner" />
            <p>Connecting to AI...</p>
          </div>
        )}

        {/* ACTIVE CALL */}
        {status === 'active' && (
          <div className="kiosk-active">
            {/* Animated pulse orb */}
            <div className="kiosk-orb-wrapper">
              <div
                className="kiosk-orb"
                style={{ transform: `scale(${pulseSize})` }}
              />
              <span className="kiosk-orb-icon">🎙️</span>
            </div>

            <p className="kiosk-listening">AI is listening...</p>

            {/* Live transcript */}
            {transcript.length > 0 && (
              <div className="kiosk-transcript">
                {transcript.slice(-6).map((msg, i) => (
                  <div key={i} className={`kiosk-msg kiosk-msg-${msg.role}`}>
                    <span className="kiosk-msg-role">
                      {msg.role === 'assistant' ? '🤖 AI' : '👤 You'}
                    </span>
                    <span className="kiosk-msg-text">{msg.text}</span>
                  </div>
                ))}
                <div ref={transcriptEndRef} />
              </div>
            )}

            <button className="kiosk-end-btn" onClick={endCall}>
              End Call
            </button>
          </div>
        )}

        {/* ENDED */}
        {status === 'ended' && (
          <div className="kiosk-ended">
            <div className="kiosk-done-icon">✅</div>
            <h2 className="kiosk-done-title">Order Placed!</h2>
            <p className="kiosk-done-sub">Your order is being prepared.</p>
            <button className="kiosk-call-btn" onClick={reset}>
              Place Another Order
            </button>

            {transcript.length > 0 && (
              <div className="kiosk-transcript kiosk-transcript-summary">
                <p className="kiosk-transcript-title">Call Summary</p>
                {transcript.map((msg, i) => (
                  <div key={i} className={`kiosk-msg kiosk-msg-${msg.role}`}>
                    <span className="kiosk-msg-role">
                      {msg.role === 'assistant' ? '🤖' : '👤'}
                    </span>
                    <span className="kiosk-msg-text">{msg.text}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
