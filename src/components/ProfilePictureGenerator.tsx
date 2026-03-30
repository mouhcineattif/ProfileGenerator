"use client";

import { useState, useRef, useCallback } from "react";
import Image from "next/image";

type Style = "corporate" | "business_casual" | "creative" | "medical" | "academic";
type Background = "studio" | "office" | "gradient" | "outdoor" | "dark";
type Gender = "male" | "female" | "neutral";

interface StyleOption {
  value: Style;
  label: string;
  description: string;
  icon: string;
}

interface BackgroundOption {
  value: Background;
  label: string;
  icon: string;
}

const STYLE_OPTIONS: StyleOption[] = [
  { value: "corporate", label: "Corporate", description: "Formal suit & tie", icon: "👔" },
  { value: "business_casual", label: "Business Casual", description: "Smart blouse or collared shirt", icon: "🧥" },
  { value: "creative", label: "Creative", description: "Modern smart casual", icon: "✨" },
  { value: "medical", label: "Medical", description: "White coat & scrubs", icon: "🩺" },
  { value: "academic", label: "Academic", description: "Professional academic look", icon: "🎓" },
];

const BACKGROUND_OPTIONS: BackgroundOption[] = [
  { value: "studio", label: "Studio White", icon: "⬜" },
  { value: "gradient", label: "Gradient", icon: "🌫️" },
  { value: "office", label: "Office", icon: "🏢" },
  { value: "outdoor", label: "Outdoor", icon: "🌿" },
  { value: "dark", label: "Dark Elegant", icon: "🌑" },
];

type Step = "upload" | "customize" | "generating" | "result";

export default function ProfilePictureGenerator() {
  const [step, setStep] = useState<Step>("upload");
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [style, setStyle] = useState<Style>("corporate");
  const [background, setBackground] = useState<Background>("studio");
  const [gender, setGender] = useState<Gender>("neutral");
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<"idle" | "uploading" | "done">("idle");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file (JPG, PNG, WEBP).");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("File size must be less than 10MB.");
      return;
    }
    setError(null);
    setUploadedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    setStep("customize");
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFileSelect(file);
    },
    [handleFileSelect]
  );

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleGenerate = async () => {
    if (!uploadedFile) return;
    setError(null);
    setStep("generating");

    try {
      // Step 1: Upload the image
      setUploadProgress("uploading");
      const formData = new FormData();
      formData.append("file", uploadedFile);
      const uploadRes = await fetch("/api/upload", { method: "POST", body: formData });
      const uploadData = await uploadRes.json();
      if (!uploadRes.ok) throw new Error(uploadData.error || "Upload failed");
      const storedUrl = uploadData.url as string;
      setUploadedUrl(storedUrl);
      setUploadProgress("done");

      // Step 2: Generate the professional image
      const genRes = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl: storedUrl, style, background, gender }),
      });
      const genData = await genRes.json();
      if (!genRes.ok) throw new Error(genData.error || "Generation failed");

      setGeneratedImageUrl(genData.imageUrl);
      setStep("result");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setStep("customize");
    }
  };

  const handleDownload = async () => {
    if (!generatedImageUrl) return;
    try {
      const response = await fetch(generatedImageUrl);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "professional-profile-picture.jpg";
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // Fallback: open in new tab
      window.open(generatedImageUrl, "_blank");
    }
  };

  const handleStartOver = () => {
    setStep("upload");
    setUploadedFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setUploadedUrl(null);
    setGeneratedImageUrl(null);
    setError(null);
    setUploadProgress("idle");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      {/* Header */}
      <header className="border-b border-white/5 bg-black/20 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-lg shadow-lg">
            📸
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight">ProShot AI</h1>
            <p className="text-xs text-slate-400">Professional Profile Picture Generator</p>
          </div>
          <div className="ml-auto">
            <span className="text-xs bg-violet-500/20 text-violet-300 border border-violet-500/30 px-2.5 py-1 rounded-full">
              Powered by FLUX AI
            </span>
          </div>
        </div>
      </header>

      {/* Progress Steps */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex items-center justify-center gap-2 mb-8">
          {(["upload", "customize", "generating", "result"] as Step[]).map((s, i) => {
            const labels = ["Upload", "Customize", "Generating", "Result"];
            const isActive = step === s;
            const isDone =
              (s === "upload" && ["customize", "generating", "result"].includes(step)) ||
              (s === "customize" && ["generating", "result"].includes(step)) ||
              (s === "generating" && step === "result");
            return (
              <div key={s} className="flex items-center gap-2">
                {i > 0 && (
                  <div className={`h-px w-8 sm:w-12 ${isDone || isActive ? "bg-violet-500" : "bg-white/10"}`} />
                )}
                <div className="flex items-center gap-1.5">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold transition-all ${
                      isDone
                        ? "bg-violet-500 text-white"
                        : isActive
                        ? "bg-violet-500/30 text-violet-300 ring-2 ring-violet-500"
                        : "bg-white/5 text-slate-500"
                    }`}
                  >
                    {isDone ? "✓" : i + 1}
                  </div>
                  <span
                    className={`text-xs hidden sm:block ${
                      isActive ? "text-white font-medium" : isDone ? "text-slate-400" : "text-slate-600"
                    }`}
                  >
                    {labels[i]}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Error Banner */}
        {error && (
          <div className="mb-6 bg-red-500/10 border border-red-500/30 text-red-300 px-4 py-3 rounded-xl text-sm flex items-start gap-2">
            <span className="mt-0.5">⚠️</span>
            <span>{error}</span>
            <button onClick={() => setError(null)} className="ml-auto text-red-400 hover:text-red-200">
              ✕
            </button>
          </div>
        )}

        {/* STEP 1: Upload */}
        {step === "upload" && (
          <div className="max-w-xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold mb-2 bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                Transform Your Photo
              </h2>
              <p className="text-slate-400 text-sm leading-relaxed">
                Upload any photo of yourself and our AI will create a polished, professional headshot ready for LinkedIn, resumes, and business profiles.
              </p>
            </div>

            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={() => fileInputRef.current?.click()}
              className={`relative border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200 ${
                isDragging
                  ? "border-violet-400 bg-violet-500/10 scale-[1.01]"
                  : "border-white/10 bg-white/3 hover:border-violet-500/50 hover:bg-violet-500/5"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileSelect(file);
                }}
              />
              <div className="text-5xl mb-4">{isDragging ? "📂" : "🖼️"}</div>
              <p className="text-white font-medium mb-1">
                {isDragging ? "Drop your photo here" : "Drop your photo here or click to browse"}
              </p>
              <p className="text-slate-400 text-sm">JPG, PNG, or WEBP · Max 10MB</p>
              <div className="mt-5">
                <span className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-colors">
                  <span>📁</span> Choose Photo
                </span>
              </div>
            </div>

            {/* Tips */}
            <div className="mt-6 grid grid-cols-3 gap-3">
              {[
                { icon: "💡", tip: "Clear face visible", sub: "No sunglasses or hats" },
                { icon: "📷", tip: "Good lighting", sub: "Well-lit, natural or indoor" },
                { icon: "🎯", tip: "Close-up shot", sub: "Head and shoulders work best" },
              ].map(({ icon, tip, sub }) => (
                <div key={tip} className="bg-white/3 rounded-xl p-3 text-center border border-white/5">
                  <div className="text-xl mb-1">{icon}</div>
                  <p className="text-xs font-medium text-slate-300">{tip}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{sub}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2: Customize */}
        {step === "customize" && previewUrl && (
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold mb-1">Customize Your Look</h2>
              <p className="text-slate-400 text-sm">Choose your professional style and background</p>
            </div>

            <div className="grid md:grid-cols-5 gap-6">
              {/* Preview */}
              <div className="md:col-span-2">
                <div className="bg-white/5 rounded-2xl p-3 border border-white/10">
                  <p className="text-xs text-slate-400 font-medium mb-2 text-center">Your Photo</p>
                  <div className="relative aspect-square rounded-xl overflow-hidden bg-black/30">
                    <Image
                      src={previewUrl}
                      alt="Your uploaded photo"
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                  <button
                    onClick={handleStartOver}
                    className="mt-3 w-full text-xs text-slate-400 hover:text-white flex items-center justify-center gap-1 py-1.5 rounded-lg hover:bg-white/5 transition-colors"
                  >
                    ← Upload different photo
                  </button>
                </div>
              </div>

              {/* Options */}
              <div className="md:col-span-3 space-y-5">
                {/* Gender */}
                <div>
                  <label className="text-sm font-medium text-slate-300 block mb-2">
                    Appearance Style
                  </label>
                  <div className="flex gap-2">
                    {(["male", "female", "neutral"] as Gender[]).map((g) => (
                      <button
                        key={g}
                        onClick={() => setGender(g)}
                        className={`flex-1 py-2 px-3 rounded-xl text-sm font-medium capitalize transition-all ${
                          gender === g
                            ? "bg-violet-600 text-white shadow-lg shadow-violet-500/20"
                            : "bg-white/5 text-slate-400 hover:bg-white/10 border border-white/5"
                        }`}
                      >
                        {g === "male" ? "👨 Male" : g === "female" ? "👩 Female" : "🧑 Neutral"}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Professional Style */}
                <div>
                  <label className="text-sm font-medium text-slate-300 block mb-2">
                    Professional Style
                  </label>
                  <div className="space-y-2">
                    {STYLE_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => setStyle(opt.value)}
                        className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all ${
                          style === opt.value
                            ? "bg-violet-600/20 border border-violet-500/50 text-white"
                            : "bg-white/3 border border-white/5 text-slate-400 hover:border-white/20 hover:bg-white/5"
                        }`}
                      >
                        <span className="text-xl">{opt.icon}</span>
                        <div>
                          <p className="text-sm font-medium">{opt.label}</p>
                          <p className="text-xs text-slate-500">{opt.description}</p>
                        </div>
                        {style === opt.value && (
                          <span className="ml-auto text-violet-400 text-sm">✓</span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Background */}
                <div>
                  <label className="text-sm font-medium text-slate-300 block mb-2">Background</label>
                  <div className="grid grid-cols-5 gap-2">
                    {BACKGROUND_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => setBackground(opt.value)}
                        className={`p-2 rounded-xl text-center transition-all ${
                          background === opt.value
                            ? "bg-violet-600/30 border border-violet-500/60 text-white"
                            : "bg-white/3 border border-white/5 text-slate-400 hover:border-white/20"
                        }`}
                      >
                        <div className="text-lg">{opt.icon}</div>
                        <p className="text-xs mt-1 leading-tight">{opt.label}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Generate Button */}
                <button
                  onClick={handleGenerate}
                  className="w-full py-4 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold rounded-xl transition-all shadow-lg shadow-violet-500/20 hover:shadow-violet-500/30 hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2 text-base"
                >
                  <span>✨</span> Generate Professional Photo
                </button>
                <p className="text-center text-xs text-slate-500">
                  Takes about 30–60 seconds · Powered by FLUX AI
                </p>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Generating */}
        {step === "generating" && (
          <div className="max-w-md mx-auto text-center py-16">
            <div className="relative w-24 h-24 mx-auto mb-8">
              <div className="absolute inset-0 rounded-full border-2 border-violet-500/20" />
              <div className="absolute inset-0 rounded-full border-t-2 border-violet-500 animate-spin" />
              <div className="absolute inset-3 rounded-full border-t-2 border-indigo-400 animate-spin" style={{ animationDuration: "1.5s", animationDirection: "reverse" }} />
              <div className="absolute inset-0 flex items-center justify-center text-2xl">✨</div>
            </div>
            <h2 className="text-2xl font-bold mb-3">Creating Your Professional Photo</h2>
            <p className="text-slate-400 text-sm mb-6 leading-relaxed">
              Our AI is analyzing your photo and generating a stunning professional headshot. This takes about 30–60 seconds.
            </p>
            <div className="space-y-2.5">
              {[
                { label: "Uploading your photo", done: uploadProgress === "done" },
                { label: "Analyzing facial features", done: uploadProgress === "done" },
                { label: "Applying professional style", done: false },
                { label: "Enhancing lighting & quality", done: false },
              ].map(({ label, done }) => (
                <div key={label} className="flex items-center gap-3 text-sm text-left bg-white/3 rounded-xl px-4 py-3 border border-white/5">
                  <div className={`w-4 h-4 rounded-full flex-shrink-0 flex items-center justify-center text-xs ${done ? "bg-violet-500" : "border border-white/20"}`}>
                    {done ? "✓" : <div className="w-1.5 h-1.5 bg-violet-400/60 rounded-full animate-pulse" />}
                  </div>
                  <span className={done ? "text-slate-300" : "text-slate-500"}>{label}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 4: Result */}
        {step === "result" && generatedImageUrl && previewUrl && (
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold mb-1">Your Professional Photo is Ready! 🎉</h2>
              <p className="text-slate-400 text-sm">Download and use on LinkedIn, resumes, and more</p>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-8">
              {/* Before */}
              <div className="bg-white/3 rounded-2xl p-4 border border-white/10">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 text-center">
                  Before
                </p>
                <div className="relative aspect-square rounded-xl overflow-hidden bg-black/30">
                  <Image
                    src={previewUrl}
                    alt="Original photo"
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
              </div>

              {/* After */}
              <div className="bg-white/3 rounded-2xl p-4 border border-violet-500/30 ring-1 ring-violet-500/20">
                <p className="text-xs font-semibold text-violet-400 uppercase tracking-wider mb-3 text-center">
                  ✨ After — AI Enhanced
                </p>
                <div className="relative aspect-square rounded-xl overflow-hidden bg-black/30">
                  <Image
                    src={generatedImageUrl}
                    alt="Professional headshot"
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <button
                onClick={handleDownload}
                className="flex-1 py-3.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold rounded-xl transition-all shadow-lg shadow-violet-500/20 flex items-center justify-center gap-2"
              >
                <span>⬇️</span> Download Photo
              </button>
              <button
                onClick={() => setStep("customize")}
                className="flex-1 py-3.5 bg-white/5 hover:bg-white/10 text-slate-300 font-medium rounded-xl border border-white/10 transition-all flex items-center justify-center gap-2"
              >
                <span>🎨</span> Try Different Style
              </button>
              <button
                onClick={handleStartOver}
                className="sm:flex-none py-3.5 px-4 bg-white/5 hover:bg-white/10 text-slate-400 font-medium rounded-xl border border-white/10 transition-all flex items-center justify-center gap-2"
              >
                <span>🔄</span> New Photo
              </button>
            </div>

            {/* Usage suggestions */}
            <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { platform: "LinkedIn", icon: "💼", color: "from-blue-600/20 to-blue-800/10 border-blue-500/20" },
                { platform: "Resume/CV", icon: "📄", color: "from-slate-600/20 to-slate-800/10 border-slate-500/20" },
                { platform: "Email", icon: "📧", color: "from-green-600/20 to-green-800/10 border-green-500/20" },
                { platform: "Slack / Teams", icon: "💬", color: "from-purple-600/20 to-purple-800/10 border-purple-500/20" },
              ].map(({ platform, icon, color }) => (
                <div key={platform} className={`bg-gradient-to-br ${color} border rounded-xl p-3 text-center`}>
                  <div className="text-xl mb-1">{icon}</div>
                  <p className="text-xs text-slate-300 font-medium">{platform}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
