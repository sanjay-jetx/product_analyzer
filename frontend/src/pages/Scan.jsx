import { useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { ArrowLeft, ImagePlus, Sparkles, X, Camera, Zap, RefreshCw } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useScan } from '../app/scanContext';

function useQueryMode() {
  const [params] = useSearchParams();
  return params.get('mode') || 'camera';
}

function ScanFrame({ children, status = 'idle' }) {
  return (
    <div className="scan-frame glass">
      <div className="scan-preview">{children}</div>
      <div className="scan-overlay" aria-hidden>
        <div className="scan-target">
          <div className="scan-corner c1" />
          <div className="scan-corner c2" />
          <div className="scan-corner c3" />
          <div className="scan-corner c4" />
          <div className={status === 'scanning' ? 'scan-line is-on' : 'scan-line'} />
        </div>
      </div>
      <div className="scan-hud">
        <div className="scan-hint">
          <Sparkles size={16} />
          <span>Align ingredients in the frame</span>
        </div>
      </div>
    </div>
  );
}

function CameraPreview({ onCapture, onError }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const start = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      streamRef.current = s;
      if (videoRef.current) videoRef.current.srcObject = s;
    } catch {
      onError?.('Could not access camera. Please grant permissions or use Upload.');
    }
  };

  const stop = () => {
    streamRef.current?.getTracks?.().forEach((t) => t.stop());
    streamRef.current = null;
  };

  useEffect(() => {
    start();
    return () => stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const capture = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92));
    if (!blob) return;
    const file = new File([blob], 'scan.jpg', { type: 'image/jpeg' });
    stop();
    onCapture(file);
  };

  return (
    <>
      <video ref={videoRef} autoPlay playsInline muted className="scan-video" />
      <canvas ref={canvasRef} style={{ display: 'none' }} />
      <motion.button className="scan-capture" whileTap={{ scale: 0.98 }} onClick={capture} type="button">
        <Camera size={18} />
        <span>Capture</span>
      </motion.button>
    </>
  );
}

function UploadPicker({ onPick }) {
  return (
    <div className="upload-card glass">
      <div className="upload-title">Upload ingredient photo</div>
      <div className="upload-sub">Choose the back label with the ingredient list clearly visible.</div>
      <label className="upload-drop" htmlFor="filePick">
        <ImagePlus size={20} />
        <span>Select image</span>
        <input
          id="filePick"
          type="file"
          accept="image/*"
          onChange={(e) => e.target.files?.[0] && onPick(e.target.files[0])}
        />
      </label>
    </div>
  );
}

export default function Scan() {
  const navigate = useNavigate();
  const mode = useQueryMode();
  const { draftImage, startDraftFromFile, clearDraft, setLastResult, addRecentScan } = useScan();
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const hasDraft = !!draftImage?.previewUrl;
  const preview = draftImage?.previewUrl;
  const status = loading ? 'scanning' : hasDraft ? 'ready' : 'idle';

  const analyze = async () => {
    if (!draftImage?.file) return;
    setLoading(true);
    setError(null);
    const formData = new FormData();
    formData.append('image', draftImage.file);
    try {
      const response = await axios.post('http://localhost:5000/api/analysis/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      const result = response.data;
      setLastResult(result);

      const ov = result?.productOverview || {};
      const safety = result?.overallSafety || {};
      addRecentScan({
        id: crypto?.randomUUID?.() || `${Date.now()}`,
        timestamp: new Date().toISOString(),
        productName: ov.productName,
        category: ov.productCategory,
        safetyScore: safety.safetyScore,
        imageUrl: preview,
        result
      });
      navigate('/results');
    } catch (e) {
      setError(e?.response?.data?.error || 'Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const headerTitle = useMemo(() => (mode === 'upload' ? 'Upload Scan' : 'Live Scan'), [mode]);

  return (
    <div className="page">
      <div className="scan-top">
        <button className="icon-btn glass" type="button" onClick={() => navigate('/')}>
          <ArrowLeft size={18} />
        </button>
        <div className="scan-top-title">
          <div className="scan-top-h">{headerTitle}</div>
          <div className="scan-top-s">Premium AI camera experience</div>
        </div>
        {hasDraft ? (
          <button className="icon-btn glass" type="button" onClick={clearDraft} aria-label="Clear image">
            <X size={18} />
          </button>
        ) : (
          <span style={{ width: 44 }} />
        )}
      </div>

      <ScanFrame status={status === 'scanning' ? 'scanning' : 'idle'}>
        {hasDraft ? (
          <img className="scan-image" src={preview} alt="Selected for analysis" />
        ) : mode === 'upload' ? (
          <div className="scan-upload-wrap">
            <UploadPicker onPick={(f) => startDraftFromFile(f)} />
          </div>
        ) : (
          <CameraPreview
            onCapture={(f) => startDraftFromFile(f)}
            onError={(msg) => setError(msg)}
          />
        )}
      </ScanFrame>

      {error && (
        <div className="alert glass" role="alert">
          <div className="alert-title">Action needed</div>
          <div className="alert-sub">{error}</div>
          <button className="alert-btn" type="button" onClick={() => navigate('/scan?mode=upload')}>
            <ImagePlus size={16} />
            Switch to Upload
          </button>
        </div>
      )}

      <div className="scan-actions">
        {hasDraft && (
          <motion.button
            className="btn-primary"
            whileTap={{ scale: 0.98 }}
            whileHover={{ y: -1 }}
            disabled={loading}
            onClick={analyze}
            type="button"
          >
            {loading ? <Zap size={18} className="spin" /> : <Zap size={18} />}
            <span>{loading ? 'Analyzing…' : 'Analyze with AI'}</span>
            <span className="scan-actions-right">
              {loading ? <span className="muted">Processing</span> : <span className="muted">~5s</span>}
            </span>
          </motion.button>
        )}

        <motion.button
          className="btn-secondary"
          whileTap={{ scale: 0.99 }}
          whileHover={{ y: -1 }}
          onClick={() => {
            clearDraft();
            setError(null);
            if (mode === 'upload') navigate('/scan');
            else navigate('/scan?mode=upload');
          }}
          type="button"
        >
          <RefreshCw size={18} />
          <span>{mode === 'upload' ? 'Switch to Camera' : 'Switch to Upload'}</span>
        </motion.button>
      </div>
    </div>
  );
}

