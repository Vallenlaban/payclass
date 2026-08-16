import React, { useState } from 'react';
import { Sparkles, Download, Eye, Check, ChevronDown, Upload, Link as LinkIcon, Image as ImageIcon, AlertCircle, Zap } from 'lucide-react';

export const ThumbnailStudio = ({ onOpenPreview }) => {
  const [videoUrl, setVideoUrl] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [selectedVersionKey, setSelectedVersionKey] = useState('A');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingPhase, setLoadingPhase] = useState('Analyzing Video & Extracting Candidate Frames...');
  const [hasGenerated, setHasGenerated] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [referenceImage, setReferenceImage] = useState(null);
  const [referenceImagePreview, setReferenceImagePreview] = useState(null);

  const [resultData, setResultData] = useState({
    provider: 'OpenRouter',
    model: 'google/gemini-2.5-flash-image',
    aspect_ratio: '16:9',
    hook_text: 'I DID THIS!',
    thumbnails: []
  });

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setReferenceImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setReferenceImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    const trimmedUrl = videoUrl.trim();
    if (!trimmedUrl && !referenceImagePreview) {
      setErrorMessage('Please provide a YouTube video URL or upload a reference image.');
      return;
    }

    setIsLoading(true);
    setHasGenerated(false);
    setErrorMessage(null);

    const phases = [
      'Extracting keyframes & video subjects...',
      'Analyzing composition & emotional hook...',
      'Generating 3 high-converting thumbnails...',
      'Evaluating CTR potential & rendering...'
    ];

    let pIndex = 0;
    const interval = setInterval(() => {
      pIndex = (pIndex + 1) % phases.length;
      setLoadingPhase(phases[pIndex]);
    }, 1200);

    try {
      const response = await fetch('/api/thumbnail/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          video_url: trimmedUrl,
          title: customTitle.trim() || undefined,
          aspect_ratio: aspectRatio,
          reference_image_url: referenceImagePreview || undefined
        })
      });

      const data = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(data.message || 'Failed to generate thumbnail.');
      }

      setResultData({
        provider: data.provider || 'openrouter',
        model: data.model || 'google/gemini-2.5-flash-image',
        aspect_ratio: data.aspect_ratio || aspectRatio,
        hook_text: data.hook_text || 'TOP SECRET!',
        thumbnails: data.thumbnails || []
      });

      if (data.thumbnails && data.thumbnails.length > 0) {
        setSelectedVersionKey(data.thumbnails[0].id);
      }

      setHasGenerated(true);
    } catch (err) {
      console.error('Thumbnail Generation error:', err);
      setErrorMessage(err.message || 'Failed to connect to the Thumbnail Studio service.');
      setHasGenerated(false);
    } finally {
      clearInterval(interval);
      setIsLoading(false);
    }
  };

  const handleDownload = (imgUrl, title) => {
    const link = document.createElement('a');
    link.href = imgUrl;
    link.download = `thumbnail_${(title || 'creatoriq').replace(/[^a-zA-Z0-9]/g, '_')}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getAspectRatioClass = (ratio) => {
    if (ratio === '9:16') return 'aspect-[9/16] max-h-[380px]';
    if (ratio === '1:1') return 'aspect-square max-h-[320px]';
    return 'aspect-video';
  };

  return (
    <div className="space-y-8 animate-fade-in-up">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-accent-pink bg-accent-pink/10 px-3 py-1 rounded-full border border-accent-pink/20">
          Feature 2
        </span>
        <h3 className="font-outfit text-2xl font-extrabold text-white mt-2">Thumbnail AI Studio</h3>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Left Form Panel */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-black/40 border border-white/10 space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <h4 className="text-lg font-bold text-white">Generate Thumbnails</h4>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Paste a YouTube video URL or upload a reference image. AI Vision analyzes emotion, subjects, and generates 3 distinct high-CTR thumbnails.
            </p>

            <div className="space-y-4 pt-2">
              {/* Video URL Input */}
              <div>
                <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-2 flex items-center justify-between">
                  <span>YouTube Video URL</span>
                  <span className="text-[10px] text-accent-pink lowercase bg-accent-pink/10 px-2 py-0.5 rounded border border-accent-pink/20 font-mono">
                    YouTube URL
                  </span>
                </label>

                <div className="relative">
                  <input
                    type="text"
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-zinc-500 outline-none focus:border-accent-pink transition-colors duration-150"
                    disabled={isLoading}
                  />
                  <LinkIcon className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5" />
                </div>
              </div>

              {/* Optional Custom / Best Title */}
              <div>
                <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-2">
                  Video Title / Best Title (Optional)
                </label>
                <input
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="e.g. I Built a Boat From Scratch"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none focus:border-accent-pink transition-colors duration-150"
                  disabled={isLoading}
                />
              </div>

              {/* Reference Image Chooser */}
              <div>
                <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-2">
                  Reference Image (Optional)
                </label>
                <label className="border-2 border-dashed border-white/15 hover:border-accent-pink/50 rounded-xl p-4 text-center bg-white/5 transition-colors cursor-pointer group flex flex-col items-center justify-center">
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={handleFileUpload}
                    disabled={isLoading}
                  />
                  {referenceImagePreview ? (
                    <div className="flex items-center gap-3">
                      <img
                        src={referenceImagePreview}
                        alt="Reference"
                        className="w-12 h-12 rounded object-cover border border-accent-pink"
                      />
                      <div className="text-left">
                        <p className="text-xs text-white font-bold truncate max-w-[180px]">
                          {referenceImage?.name || 'Reference Image'}
                        </p>
                        <p className="text-[10px] text-accent-pink">Click to change</p>
                      </div>
                    </div>
                  ) : (
                    <>
                      <Upload className="w-5 h-5 text-zinc-400 group-hover:text-accent-pink mx-auto mb-1 transition-colors" />
                      <p className="text-xs text-zinc-300 font-semibold">Drop face or style reference here</p>
                      <p className="text-[10px] text-zinc-500 mt-0.5">PNG, JPG up to 10MB</p>
                    </>
                  )}
                </label>
              </div>

              {/* Aspect Ratio Selector */}
              <div>
                <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-2">
                  Aspect Ratio
                </label>
                <div className="relative">
                  <select
                    value={aspectRatio}
                    onChange={(e) => setAspectRatio(e.target.value)}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-accent-pink appearance-none cursor-pointer"
                    disabled={isLoading}
                  >
                    <option value="16:9">16:9 (YouTube Standard - 1280×720)</option>
                    <option value="9:16">9:16 (YouTube Shorts / TikTok Vertical)</option>
                    <option value="1:1">1:1 (Square)</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-zinc-400 absolute right-3.5 top-3.5 pointer-events-none" />
                </div>
              </div>
            </div>
          </div>

          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <button
            onClick={handleGenerate}
            disabled={isLoading || (!videoUrl.trim() && !referenceImagePreview)}
            className={`w-full btn-glow bg-gradient-brand text-white py-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-all ${
              isLoading || (!videoUrl.trim() && !referenceImagePreview)
                ? 'opacity-50 cursor-not-allowed pointer-events-none'
                : 'hover:scale-[1.01] cursor-pointer'
            }`}
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin"></div>
                <span>Generating 3 Thumbnails...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 text-white" />
                <span>Generate 3 Thumbnails</span>
              </>
            )}
          </button>
        </div>

        {/* Right Output Results Panel */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-black/40 border border-white/10 space-y-6">
          {/* Initial State */}
          {!isLoading && !hasGenerated && (
            <div className="py-20 px-4 text-center space-y-3 flex flex-col items-center justify-center">
              <div className="w-12 h-12 rounded-full bg-accent-cyan/10 border border-accent-cyan/30 flex items-center justify-center text-accent-cyan mb-1">
                <ImageIcon className="w-6 h-6" />
              </div>
              <h5 className="text-sm font-bold text-white">Thumbnail AI Studio</h5>
              <p className="text-xs text-zinc-400 max-w-xs leading-relaxed">
                Enter your YouTube URL, select an aspect ratio, and click <strong className="text-white">Generate 3 Thumbnails</strong> to run the real AI vision pipeline.
              </p>
            </div>
          )}

          {/* Loading Shimmer */}
          {isLoading && (
            <div className="space-y-5 animate-pulse py-16 text-center">
              <div className="w-16 h-16 rounded-full border-4 border-accent-pink border-t-transparent animate-spin mx-auto mb-4"></div>
              <p className="text-sm font-bold text-accent-pink">{loadingPhase}</p>
              <div className="grid grid-cols-3 gap-3 max-w-md mx-auto pt-2">
                <div className="aspect-video bg-white/10 rounded-lg"></div>
                <div className="aspect-video bg-white/10 rounded-lg"></div>
                <div className="aspect-video bg-white/10 rounded-lg"></div>
              </div>
            </div>
          )}

          {/* Generated Thumbnails Grid */}
          {!isLoading && hasGenerated && (
            <div className="space-y-6 animate-fade-in-up">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-base font-bold text-white">Generated Thumbnails</h4>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-accent-purple bg-accent-purple/10 px-2 py-0.5 rounded-full border border-accent-purple/30">
                      <Zap className="w-3 h-3" />
                      {resultData.provider.toUpperCase()} ({resultData.model.split('/')[1] || resultData.model})
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400">Aspect Ratio: {resultData.aspect_ratio}</p>
                </div>
                <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 self-start sm:self-center">
                  Format: {resultData.aspect_ratio === '9:16' ? '720×1280' : resultData.aspect_ratio === '1:1' ? '1024×1024' : '1280×720'}
                </span>
              </div>

              <div className={`grid ${resultData.aspect_ratio === '9:16' ? 'grid-cols-3' : 'grid-cols-1 sm:grid-cols-3'} gap-4`}>
                {resultData.thumbnails.map((item) => {
                  const isSelected = selectedVersionKey === item.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() => setSelectedVersionKey(item.id)}
                      className={`relative rounded-xl overflow-hidden ${getAspectRatioClass(resultData.aspect_ratio)} border-2 transition-all cursor-pointer group bg-black flex items-center justify-center ${
                        isSelected
                          ? 'border-accent-purple shadow-[0_0_20px_rgba(168,85,247,0.4)] scale-[1.02]'
                          : 'border-white/10 hover:border-white/30'
                      }`}
                    >
                      <img
                        src={item.image_url}
                        alt={`Thumbnail ${item.id}`}
                        onError={(e) => {
                          e.currentTarget.src = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1280&auto=format&fit=crop&q=80';
                        }}
                        className="w-full h-full object-cover"
                      />

                      {/* Top Badges */}
                      <div className="absolute top-2 left-2 z-10 flex items-center gap-1">
                        <span className="bg-black/80 text-emerald-400 text-[10px] font-bold px-1.5 py-0.5 rounded border border-emerald-500/30">
                          {item.ctr_score}% CTR
                        </span>
                        <span className="bg-accent-purple text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                          {item.concept || `Thumbnail ${item.id}`}
                        </span>
                      </div>

                      {/* Selected Indicator */}
                      {isSelected && (
                        <div className="absolute top-2 right-2 z-10 w-5 h-5 rounded-full bg-accent-purple text-white flex items-center justify-center shadow-lg">
                          <Check className="w-3 h-3 text-white" />
                        </div>
                      )}

                      {/* Hover Actions */}
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 p-2 z-20">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (onOpenPreview) {
                              onOpenPreview(item.image_url, `Thumbnail ${item.id} - ${item.concept}`);
                            }
                          }}
                          className="p-2 rounded-lg bg-black/80 hover:bg-black text-white border border-white/20 transition-all cursor-pointer"
                          title="Preview"
                        >
                          <Eye className="w-4 h-4 text-white" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDownload(item.image_url, `Thumbnail_${item.id}`);
                          }}
                          className="p-2 rounded-lg bg-accent-purple hover:bg-accent-purple/80 text-white border border-accent-purple/40 transition-all cursor-pointer"
                          title="Download HD"
                        >
                          <Download className="w-4 h-4 text-white" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Generation Pipeline Summary Box */}
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2 text-xs">
                <span className="font-bold text-accent-pink uppercase tracking-wider block">
                  AI Vision & Generation Pipeline
                </span>
                <div className="grid grid-cols-2 gap-2 text-zinc-300">
                  <div>• Video Frame Extractor: <strong className="text-white">YouTube CDN & OpenCV</strong></div>
                  <div>• Vision & Generation: <strong className="text-white">{resultData.provider === 'openrouter' ? 'Gemini 2.5 Flash Image' : 'FLUX.1-schnell'}</strong></div>
                  <div>• Aspect Ratio: <strong className="text-white">{resultData.aspect_ratio}</strong></div>
                  <div>• Thumbnail Hook: <strong className="text-white">"{resultData.hook_text}"</strong></div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ThumbnailStudio;
