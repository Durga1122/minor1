"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { Shell } from '@/components/Shell';

export default function ModelAndMethodologyPage() {
  const [activeStage, setActiveStage] = useState<number>(3);

  const pipelineStages = [
    {
      num: "STAGE 01",
      title: "Image Ingestion",
      icon: "photo_camera",
      desc: "High-resolution optical capture (3840×2160) normalized down to uniform floating-point domain.",
      metricLabel: "TENSOR SHAPE",
      metricVal: "[B, 3, 224, 224]",
      subMetric: "Norm: μ=[0.485, 0.456, 0.406]"
    },
    {
      num: "STAGE 02",
      title: "CLAHE Filtering",
      icon: "tune",
      desc: "Contrast Limited Adaptive Histogram Equalization & bilateral edge-preserving smoothing.",
      metricLabel: "CLIP LIMIT",
      metricVal: "2.0 / TileGrid 8×8",
      subMetric: "Color Space: CIE L*a*b*"
    },
    {
      num: "STAGE 03",
      title: "CBAM Attention",
      icon: "psychology",
      desc: "ResNet-50 residual backbone interwoven with channel and spatial gating mechanisms.",
      metricLabel: "BOTTLENECK DIM",
      metricVal: "2048 Channel Maps",
      subMetric: "Dual-Attention Multipliers"
    },
    {
      num: "STAGE 04",
      title: "Softmax Head",
      icon: "view_column",
      desc: "Temperature-scaled probabilistic logits spanning 5 discrete fruit health categorizations.",
      metricLabel: "OUTPUT VECTOR",
      metricVal: "P(y | x) ∈ ℝ⁵",
      subMetric: "Scaling Factor τ = 1.25"
    },
    {
      num: "STAGE 05",
      title: "Grad-CAM XAI",
      icon: "radar",
      desc: "Target gradient backprop into conv5_block3_out, producing localized visual attribution.",
      metricLabel: "SALIENCY MESH",
      metricVal: "7×7 → 224×224",
      subMetric: "ReLU Attribution Cutoff"
    }
  ];

  return (
    <Shell>
      <div className="relative w-full px-space-lg py-space-lg min-h-screen">
        <div className="flex flex-col w-full">
          {/* Faculty Research Note Banner */}
          <div className="w-full mb-space-lg bg-surface-container-low p-space-md rounded-lg shadow-sm border border-surface-container-highest/40 font-mono">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-space-sm">
              <div className="flex items-center gap-space-sm">
                <div className="w-7 h-7 rounded bg-surface-container-high flex items-center justify-center text-primary-container shrink-0">
                  <span className="material-symbols-outlined text-[18px]">verified</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-label-sm text-label-sm text-primary-container uppercase tracking-widest font-semibold">
                    Faculty Research Protocol // CSE AI/ML Node
                  </span>
                  <p className="font-body-sm text-[11px] text-on-surface-variant mt-0.5 font-sans">
                    <strong className="text-on-surface">FACULTY RESEARCH NOTE:</strong> Model weights are currently uninitialized. The deep convolutional architecture, dual attention gates, and explainability mathematical formulations detailed below represent the proposed CSE AI/ML faculty review implementation.
                  </p>
                </div>
              </div>
              <div className="inline-flex items-center gap-space-xs px-space-sm py-1 bg-surface-container-high rounded self-start md:self-auto shrink-0 border border-surface-container-highest/50">
                <span className="w-2 h-2 rounded-full bg-primary-container animate-pulse"></span>
                <span className="font-label-sm text-[9px] text-on-surface tracking-wider uppercase font-semibold">
                  Arch Status: Validated In Vitro
                </span>
              </div>
            </div>
          </div>

          {/* Editorial Section Title Header */}
          <div className="flex flex-col mb-space-xl">
            <div className="flex items-center gap-space-xs mb-space-xs font-label-md text-label-md text-secondary tracking-widest uppercase font-mono">
              <span>04</span>
              <span className="text-on-surface-variant opacity-40">/</span>
              <span>Cognitive Architecture & Explainability Taxonomy</span>
            </div>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md">
              <div>
                <h1 className="font-headline-xl text-headline-xl text-primary tracking-tight">
                  Inside the intelligence.
                </h1>
                <p className="font-headline-md text-headline-md text-on-surface-variant italic mt-1">
                  From fruit pixels to explainable quality predictions.
                </p>
              </div>
              <div className="flex items-center gap-space-sm bg-surface-container-low px-space-md py-space-sm rounded-lg self-start lg:self-auto shadow-sm border border-surface-container-highest/40 font-mono">
                <div className="flex flex-col">
                  <span className="font-label-sm text-[9px] text-on-surface-variant uppercase tracking-widest">
                    Inference Complexity
                  </span>
                  <span className="font-label-lg text-label-lg text-primary font-bold">
                    4.12 GFLOPs / Specimen
                  </span>
                </div>
                <span className="text-on-surface-variant opacity-30 text-body-lg">|</span>
                <div className="flex flex-col">
                  <span className="font-label-sm text-[9px] text-on-surface-variant uppercase tracking-widest">
                    Target Latency
                  </span>
                  <span className="font-label-lg text-label-lg text-primary-container font-bold">
                    &lt; 18.4 ms (RTX 4090)
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 1: End-to-End Visual Telemetry Pipeline (5 Connected Stages) */}
          <section className="flex flex-col mb-space-xl">
            <div className="flex items-center justify-between mb-space-md">
              <div className="flex items-center gap-space-xs">
                <span className="w-1.5 h-3.5 bg-primary-container rounded-full"></span>
                <h2 className="font-headline-sm text-headline-sm text-primary">
                  01. End-to-End Visual Telemetry Pipeline
                </h2>
              </div>
              <span className="font-label-sm text-[9.5px] text-on-surface-variant uppercase tracking-widest font-mono">
                Sequential Flow • High-Res RGB Tensor Path
              </span>
            </div>

            {/* 5-Stage Bento Ribbon Grid */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-space-sm relative">
              {pipelineStages.map((stage, idx) => {
                const isSelected = activeStage === idx + 1;
                return (
                  <div
                    key={stage.num}
                    onClick={() => setActiveStage(idx + 1)}
                    className={`flex flex-col rounded-lg p-space-md relative overflow-hidden shadow-sm transition-all cursor-pointer border ${
                      isSelected
                        ? "bg-surface-container-high border-primary-container/60 shadow-[0_0_15px_rgba(200,241,105,0.15)]"
                        : "bg-surface-container-low hover:bg-surface-container border-surface-container-highest/40"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-space-sm font-mono">
                      <span className={`font-label-sm text-[9px] px-2 py-0.5 rounded font-bold tracking-wider ${
                        isSelected ? "bg-primary-container text-on-primary" : "bg-surface-container-high text-primary-container"
                      }`}>
                        {stage.num}
                      </span>
                      <span className={`material-symbols-outlined text-[16px] ${isSelected ? "text-primary-container" : "text-on-surface-variant"}`}>
                        {stage.icon}
                      </span>
                    </div>
                    <h3 className="font-headline-sm text-headline-sm text-primary mb-1">
                      {stage.title}
                    </h3>
                    <p className="font-body-sm text-[11px] text-on-surface-variant mb-space-md">
                      {stage.desc}
                    </p>
                    <div className="mt-auto pt-space-xs bg-surface-container-lowest/80 p-2 rounded font-mono border border-surface-container-highest/30">
                      <span className="font-label-sm text-[8.5px] text-secondary block font-semibold">
                        {stage.metricLabel}
                      </span>
                      <span className="font-label-md text-[11px] text-primary font-bold">
                        {stage.metricVal}
                      </span>
                      <span className="font-label-sm text-[8px] text-on-surface-variant block mt-0.5">
                        {stage.subMetric}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Section 2: Deep Neural Morphology & CBAM Attention Mechanism */}
          <section className="flex flex-col mb-space-xl">
            <div className="flex items-center justify-between mb-space-md">
              <div className="flex items-center gap-space-xs">
                <span className="w-1.5 h-3.5 bg-primary-container rounded-full"></span>
                <h2 className="font-headline-sm text-headline-sm text-primary">
                  02. Deep Neural Morphology & CBAM Attention Mechanism
                </h2>
              </div>
              <span className="font-label-sm text-[9.5px] text-secondary uppercase tracking-widest font-mono">
                ResNet-50 Bottleneck + Dual Spatial-Channel Gates
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-md">
              {/* Left Column: Formulations & Rigor (7 Cols) */}
              <div className="lg:col-span-7 flex flex-col gap-space-md">
                {/* Residual Trunk */}
                <div className="bg-surface-container-low p-space-md rounded-lg shadow-sm border border-surface-container-highest/40">
                  <div className="flex items-center justify-between mb-space-xs font-mono">
                    <span className="font-label-sm text-label-sm text-primary-container uppercase tracking-wider font-semibold">
                      Residual Trunk Dynamics
                    </span>
                    <span className="font-label-sm text-[9px] text-on-surface-variant">
                      DEPTH: 50 LAYERS // 25.56M PARAMS
                    </span>
                  </div>
                  <p className="font-body-md text-body-md text-on-surface mb-space-sm leading-relaxed">
                    The feature extraction core leverages identity mapping skip connections formulated as{" "}
                    <code className="bg-surface-container-highest px-1.5 py-0.5 rounded text-primary-container font-mono text-body-sm">
                      y = ℱ(x, &#123;Wᵢ&#125;) + x
                    </code>
                    . By alleviating the vanishing gradient dilemma across deep botanical representations, the network preserves micro-texture features (cuticle russeting, lenticel spots) alongside macro fruit contour curvature.
                  </p>

                  {/* CBAM Breakdown */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-space-sm mt-space-sm">
                    <div className="bg-surface-container p-space-sm rounded border border-surface-container-highest/30">
                      <span className="font-label-sm text-[9.5px] text-secondary font-bold block mb-1 font-mono">
                        CHANNEL ATTENTION (M_c)
                      </span>
                      <p className="font-body-sm text-[11px] text-on-surface-variant mb-space-xs">
                        Captures &ldquo;what&rdquo; botanical cues matter by squeezing spatial axes through parallel AvgPool and MaxPool MLPs.
                      </p>
                      <div className="p-2 bg-surface-container-lowest rounded font-mono text-[9px] text-primary-container">
                        M_c(F) = σ(W₁(W₀(F_avg^c)) + W₁(W₀(F_max^c)))
                      </div>
                    </div>

                    <div className="bg-surface-container p-space-sm rounded border border-surface-container-highest/30">
                      <span className="font-label-sm text-[9.5px] text-secondary font-bold block mb-1 font-mono">
                        SPATIAL ATTENTION (M_s)
                      </span>
                      <p className="font-body-sm text-[11px] text-on-surface-variant mb-space-xs">
                        Isolates &ldquo;where&rdquo; lesion vectors are positioned using 7×7 convolution over concatenated channel statistics.
                      </p>
                      <div className="p-2 bg-surface-container-lowest rounded font-mono text-[9px] text-primary-container">
                        M_s(F) = σ(f⁷ˣ⁷([AvgPool(F); MaxPool(F)]))
                      </div>
                    </div>
                  </div>
                </div>

                {/* Grad-CAM Calculus Box */}
                <div className="bg-surface-container-low p-space-md rounded-lg shadow-sm border border-surface-container-highest/40">
                  <div className="flex items-center justify-between mb-space-xs font-mono">
                    <div className="flex items-center gap-space-xs">
                      <span className="material-symbols-outlined text-primary-container text-[18px]">calculate</span>
                      <span className="font-label-sm text-label-sm text-primary-container uppercase tracking-wider font-semibold">
                        Grad-CAM Attribution Calculus
                      </span>
                    </div>
                    <span className="font-label-sm text-[9px] text-on-surface-variant">
                      BACKPROP SENSITIVITY FORMULA
                    </span>
                  </div>
                  <p className="font-body-sm text-[11px] text-on-surface-variant mb-space-sm">
                    Neuron importance weights α_k^c are computed by pooling the gradients of target class score Y^c with respect to final activation map A^k:
                  </p>
                  <div className="bg-surface-container-lowest p-space-md rounded text-center border border-outline-variant/30 font-mono">
                    <div className="font-headline-sm text-headline-sm text-primary font-mono tracking-wider">
                      L_Grad-CAM^c = ReLU( ∑_k α_k^c · A^k )
                    </div>
                    <div className="font-label-sm text-[9.5px] text-secondary mt-space-xs">
                      where α_k^c = (1/Z) ∑_i ∑_j (∂Y^c / ∂A_{"{i,j}"}^k)
                    </div>
                  </div>
                  <p className="font-body-sm text-[11px] text-on-surface-variant mt-space-sm">
                    Applying rectified linear unit activation (ReLU) guarantees only features positively correlating with the selected quality degradation class are projected onto the agronomic operator overlay.
                  </p>
                </div>
              </div>

              {/* Right Column: Visual Pathology Localization Diagram (5 Cols) */}
              <div className="lg:col-span-5 flex flex-col bg-surface-container-low p-space-md rounded-lg shadow-sm border border-surface-container-highest/40 font-mono">
                <div className="flex items-center justify-between mb-space-xs">
                  <span className="font-label-sm text-label-sm text-primary-container uppercase tracking-wider font-semibold">
                    Optical Inspection Overlay
                  </span>
                  <span className="font-label-sm text-[9px] text-secondary">SPECIMEN #APL-8842-X</span>
                </div>
                <p className="font-body-sm text-[11px] text-on-surface-variant mb-space-sm font-sans">
                  Simulated receptive field attribution mapping scab necrosis (<em className="text-on-surface">Venturia inaequalis</em>) on standard Gala cultivar test matrix.
                </p>

                {/* Specimen Image Viewport */}
                <div className="relative w-full aspect-[4/3] rounded overflow-hidden bg-surface-container-lowest shadow-inner mb-space-sm border border-outline-variant/30">
                  <img
                    src="/samples/demo-apple-culled.svg"
                    alt="Specimen Analysis"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 pointer-events-none p-3 flex flex-col justify-between font-mono">
                    <div className="flex justify-between items-start text-[9px] text-primary-container drop-shadow-md">
                      <span>FOV: 84.6° // OPTIC_01</span>
                      <span>RES: 224×224 TENSOR</span>
                    </div>

                    {/* Target Lesion Bounding Box HUD */}
                    <div className="absolute top-[34%] left-[42%] w-[22%] h-[20%] border-2 border-primary-container bg-primary-container/10 flex flex-col justify-between p-1 shadow-[0_0_12px_rgba(200,241,105,0.4)]">
                      <div className="flex justify-between items-center text-[8px] text-primary-container font-bold leading-none">
                        <span>L_01</span>
                        <span>IoU: 0.941</span>
                      </div>
                      <div className="flex justify-center items-center">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary-container animate-ping"></span>
                      </div>
                      <div className="text-[8px] text-on-primary bg-primary-container px-1 self-start rounded-xs font-bold">
                        CONF: 96.8%
                      </div>
                    </div>

                    {/* Coordinate Anchor */}
                    <div className="absolute top-[44%] left-[64%] w-16 h-[1px] bg-primary-container pointer-events-none"></div>
                    <div className="absolute top-[41%] left-[76%] bg-surface-container-lowest/90 px-2 py-1 rounded border-l-2 border-primary-container text-[8.5px] text-on-surface">
                      <span className="text-primary-container block font-semibold">ATTRIBUTION CENTROID</span>
                      X: 114.2 // Y: 98.7 px<br />
                      GRAD: +0.892 ΔY
                    </div>

                    <div className="flex justify-between items-end text-[9px] text-secondary drop-shadow-md">
                      <span>HEATMAP: CONV5_B3_OUT</span>
                      <span>TEMP_SCALE: 1.25</span>
                    </div>
                  </div>
                </div>

                {/* Telemetry Specimen Metadata Row */}
                <div className="grid grid-cols-3 gap-space-xs bg-surface-container p-space-xs rounded border border-surface-container-highest/30">
                  <div className="flex flex-col text-center">
                    <span className="font-label-sm text-[8px] text-on-surface-variant uppercase">Classification</span>
                    <span className="font-label-md text-label-md text-primary font-bold">Grade B (Blemish)</span>
                  </div>
                  <div className="flex flex-col text-center">
                    <span className="font-label-sm text-[8px] text-on-surface-variant uppercase">Saliency Peak</span>
                    <span className="font-label-md text-label-md text-primary-container font-bold">0.9744 λ</span>
                  </div>
                  <div className="flex flex-col text-center">
                    <span className="font-label-sm text-[8px] text-on-surface-variant uppercase">Inference Time</span>
                    <span className="font-label-md text-label-md text-secondary font-bold">16.82 ms</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Section 3: Proposed Technology & Scientific Stack (8 Bento Tech Cards) */}
          <section className="flex flex-col mb-space-xl">
            <div className="flex items-center justify-between mb-space-md">
              <div className="flex items-center gap-space-xs">
                <span className="w-1.5 h-3.5 bg-primary-container rounded-full"></span>
                <h2 className="font-headline-sm text-headline-sm text-primary">
                  03. Proposed Technology & Scientific Stack
                </h2>
              </div>
              <span className="font-label-sm text-[9.5px] text-on-surface-variant uppercase tracking-widest font-mono">
                Compute Core & Vision Libraries
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-space-sm font-mono">
              {[
                { name: "Python 3.11", role: "CORE RUNTIME", roleColor: "text-secondary", desc: "Asynchronous execution orchestrator running CPython optimizations with zero-copy memory buffers.", code: "PEP 659 Specialized Bytecode", codeColor: "text-primary-container" },
                { name: "PyTorch 2.4", role: "TENSOR ENGINE", roleColor: "text-primary-container", desc: "TorchScript JIT compiler harness utilizing native CUDA 12.4 cuDNN acceleration kernels.", code: "torch.compile(mode=\"max-autotune\")", codeColor: "text-secondary" },
                { name: "OpenCV 4.9", role: "CV PIPELINE", roleColor: "text-on-surface-variant", desc: "Spatial CLAHE normalization, morphology kernels, and morphological noise filtering.", code: "cv2.createCLAHE(clipLimit=2.0)", codeColor: "text-primary-container" },
                { name: "Pillow (PIL)", role: "PIXEL PARSER", roleColor: "text-on-surface-variant", desc: "High-throughput decoded image format serialization and color space gamut remapping.", code: "SIMD-accelerated Bilinear Resize", codeColor: "text-secondary" },
                { name: "NumPy 1.26", role: "BLAS ENGINE", roleColor: "text-secondary", desc: "OpenBLAS linear algebra vectorization for vectorized spatial metrics and histogram ops.", code: "AVX-512 Matrix Multiplies", codeColor: "text-primary-container" },
                { name: "Torch-CAM", role: "XAI PROTOTYPE", roleColor: "text-primary-container", desc: "Class Activation Mapping extractor implementing hooks into conv5 residual output ports.", code: "GradCAM(model, target_layer)", codeColor: "text-secondary" },
                { name: "Scikit-Learn", role: "EVALUATION", roleColor: "text-on-surface-variant", desc: "Validation metrics scoring, macro F1 calculations, and cross-validation folding partitions.", code: "StratifiedKFold(n_splits=5)", codeColor: "text-primary-container" },
                { name: "Next.js & WebGL", role: "TELEMETRY UI", roleColor: "text-secondary", desc: "High-frequency diagnostic dashboard delivering sub-millisecond shader reticle graphics.", code: "60 FPS Hardware Viewport", codeColor: "text-primary-container" }
              ].map((tech) => (
                <div
                  key={tech.name}
                  className="flex flex-col bg-surface-container-low p-space-md rounded-lg shadow-sm hover:bg-surface-container transition-all border border-surface-container-highest/40 group"
                >
                  <div className="flex items-center justify-between mb-space-xs">
                    <span className="font-label-md text-label-md text-primary font-bold">{tech.name}</span>
                    <span className={`font-label-sm text-[8.5px] ${tech.roleColor} font-mono`}>{tech.role}</span>
                  </div>
                  <p className="font-body-sm text-[11px] text-on-surface-variant mb-space-sm font-sans leading-relaxed">
                    {tech.desc}
                  </p>
                  <span className={`font-label-sm text-[9px] ${tech.codeColor} font-mono mt-auto`}>
                    {tech.code}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Section 4: Evaluation Metric Taxonomy (5 Metric Cards) */}
          <section className="flex flex-col mb-space-xl">
            <div className="flex items-center justify-between mb-space-md">
              <div className="flex items-center gap-space-xs">
                <span className="w-1.5 h-3.5 bg-primary-container rounded-full"></span>
                <h2 className="font-headline-sm text-headline-sm text-primary">
                  04. Evaluation Metric Taxonomy
                </h2>
              </div>
              <span className="font-label-sm text-[9.5px] text-secondary uppercase tracking-widest font-mono">
                Agronomic Quality Validation Criteria
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-space-sm font-mono">
              {[
                { name: "Overall Accuracy", icon: "donut_large", formula: "(TP + TN) / (TP + TN + FP + FN)", desc: "Measures gross agreement across all harvest classes. Provides high-level assurance of model fidelity across large-scale sorting conveyor throughput.", target: "Target Criterion: > 94.5%" },
                { name: "Precision (Purity)", icon: "filter_center_focus", formula: "TP / (TP + FP)", desc: "Guarantees that fruit classified as 'Export Grade Extra Fancy' contains minimal false positives, safeguarding commercial brand premium in export shipping.", target: "Target Criterion: > 96.0%" },
                { name: "Recall (Sensitivity)", icon: "search_check", formula: "TP / (TP + FN)", desc: "Critical disease containment parameter: captures the proportion of fungal rot or codling moth entries flagged before entering cold storage bins.", target: "Target Criterion: > 98.2%" },
                { name: "Harmonic F1 Mean", icon: "balance", formula: "2 · (Prec · Rec) / (Prec + Rec)", desc: "Accounts for class imbalance typical in orchard populations, where severe pathological damage occurs in less than 5% of healthy crops.", target: "Target Criterion: > 97.0%" },
                { name: "Confusion Matrix", icon: "grid_4x4", formula: "C_{i,j} ∈ ℝ^{5 × 5}", desc: "Five-tier cross-tabulation mapping (Extra Fancy, Fancy, Utility, Processing, Cull) isolating boundary misclassifications for agro-economic modeling.", target: "Target Criterion: Sparse Off-Diagonals" }
              ].map((metric) => (
                <div
                  key={metric.name}
                  className="flex flex-col bg-surface-container-low p-space-md rounded-lg shadow-sm border border-surface-container-highest/40"
                >
                  <div className="flex items-center justify-between mb-space-xs">
                    <span className="font-label-sm text-[9.5px] text-primary-container uppercase tracking-wider font-semibold">
                      {metric.name}
                    </span>
                    <span className="material-symbols-outlined text-[16px] text-secondary">{metric.icon}</span>
                  </div>
                  <div className="bg-surface-container p-2 rounded mb-space-sm font-mono text-[9.5px] text-primary text-center border border-surface-container-highest/30">
                    {metric.formula}
                  </div>
                  <p className="font-body-sm text-[11px] text-on-surface-variant leading-relaxed mb-space-xs font-sans">
                    {metric.desc}
                  </p>
                  <div className="mt-auto pt-2 border-t border-surface-container-highest/30">
                    <span className="font-label-sm text-[8.5px] text-secondary uppercase font-semibold">
                      {metric.target}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Section 5: Development & Research Roadmap (5 Milestone Phases) */}
          <section className="flex flex-col mb-space-xl">
            <div className="flex items-center justify-between mb-space-md">
              <div className="flex items-center gap-space-xs">
                <span className="w-1.5 h-3.5 bg-primary-container rounded-full"></span>
                <h2 className="font-headline-sm text-headline-sm text-primary">
                  05. Development & Research Roadmap
                </h2>
              </div>
              <span className="font-label-sm text-[9.5px] text-on-surface-variant uppercase tracking-widest font-mono">
                Phase Horizon • 2024–2025 Milestones
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-space-sm font-mono">
              {[
                { phase: "PHASE 01", status: "COMPLETE", title: "Frontend Prototype", desc: "High-fidelity Next.js telemetry client, HUD bounding box rendering canvas, and comprehensive methodology UX.", highlight: true, footerIcon: "check_circle", footerText: "Current Stage Delivered" },
                { phase: "PHASE 02", status: "PLANNED Q1 2025", title: "Backend & FastAPI", desc: "Asynchronous REST endpoints, GPU worker queue pool (Celery/Redis), and automated image downsampling endpoints.", highlight: false, footerIcon: "pending", footerText: "Arch Spec Ready" },
                { phase: "PHASE 03", status: "PLANNED Q1 2025", title: "Dataset & Training", desc: "Curating 15,000 multi-spectral pomological images, synthetic data augmentation, and PyTorch transfer tuning.", highlight: false, footerIcon: "schedule", footerText: "Orchard Ingestion" },
                { phase: "PHASE 04", status: "PLANNED Q2 2025", title: "Grad-CAM Hooks", desc: "Integration of live tensor saliency generation hooks, real-time colormap overlays, and dynamic receptive thresholding.", highlight: false, footerIcon: "schedule", footerText: "CUDA Kernel Bindings" },
                { phase: "PHASE 05", status: "SUMMER 2025", title: "Field Validation", desc: "Orchard edge deployment on NVIDIA Jetson AGX Orin robotics rigs during commercial apple harvesting cycle.", highlight: false, footerIcon: "schedule", footerText: "Field Deployment Trials" }
              ].map((rd) => (
                <div
                  key={rd.phase}
                  className={`flex flex-col p-space-md rounded-lg shadow-sm relative overflow-hidden transition-all border ${
                    rd.highlight
                      ? "bg-surface-container-high border-primary-container/60 shadow-[0_0_15px_rgba(200,241,105,0.15)]"
                      : "bg-surface-container-low hover:bg-surface-container border-surface-container-highest/40"
                  }`}
                >
                  <div className="flex items-center justify-between mb-space-xs">
                    <span className={`font-label-sm text-[9px] px-2 py-0.5 rounded font-bold uppercase ${
                      rd.highlight ? "bg-primary-container text-on-primary" : "bg-surface-container-high text-secondary"
                    }`}>
                      {rd.phase}
                    </span>
                    <span className={`font-label-sm text-[8.5px] ${rd.highlight ? "text-primary-container" : "text-on-surface-variant"}`}>
                      {rd.status}
                    </span>
                  </div>
                  <h3 className="font-headline-sm text-headline-sm text-primary mt-1 mb-1 font-sans">
                    {rd.title}
                  </h3>
                  <p className="font-body-sm text-[11px] text-on-surface-variant mb-space-md font-sans leading-relaxed">
                    {rd.desc}
                  </p>
                  <div className={`mt-auto flex items-center gap-space-xs font-label-sm text-[9.5px] font-semibold ${
                    rd.highlight ? "text-primary-container" : "text-secondary"
                  }`}>
                    <span className="material-symbols-outlined text-[16px]">{rd.footerIcon}</span>
                    <span>{rd.footerText}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Section 6: Peer-Reviewed Scientific References */}
          <section className="flex flex-col bg-surface-container-low p-space-md rounded-lg shadow-sm mb-space-lg border border-surface-container-highest/40 font-mono">
            <div className="flex items-center justify-between mb-space-sm pb-space-xs border-b border-surface-container-highest/30">
              <div className="flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-[18px] text-primary-container">menu_book</span>
                <h2 className="font-headline-sm text-headline-sm text-primary font-sans">
                  06. Peer-Reviewed Academic Citations
                </h2>
              </div>
              <span className="font-label-sm text-[9.5px] text-on-surface-variant uppercase tracking-widest">
                IEEE / CVPR / ECCV ARCHIVES
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
              {/* Citation 1 */}
              <div className="flex flex-col bg-surface-container p-space-sm rounded border border-surface-container-highest/30">
                <span className="font-label-sm text-[9.5px] text-primary-container font-mono uppercase font-bold">
                  [1] Deep Residual Learning
                </span>
                <p className="font-body-sm text-[11px] text-on-surface mt-1 leading-snug font-sans">
                  He, K., Zhang, X., Ren, S., &amp; Sun, J. (2016). Deep Residual Learning for Image Recognition. In <em>Proceedings of the IEEE Conference on Computer Vision and Pattern Recognition (CVPR)</em>, pp. 770–778.
                </p>
                <span className="font-label-sm text-[9px] text-on-surface-variant mt-2 font-mono">
                  DOI: 10.1109/CVPR.2016.90
                </span>
              </div>

              {/* Citation 2 */}
              <div className="flex flex-col bg-surface-container p-space-sm rounded border border-surface-container-highest/30">
                <span className="font-label-sm text-[9.5px] text-primary-container font-mono uppercase font-bold">
                  [2] CBAM Attention Module
                </span>
                <p className="font-body-sm text-[11px] text-on-surface mt-1 leading-snug font-sans">
                  Woo, S., Park, J., Lee, J. Y., &amp; Kweon, I. S. (2018). CBAM: Convolutional Block Attention Module. In <em>Proceedings of the European Conference on Computer Vision (ECCV)</em>, pp. 3–19.
                </p>
                <span className="font-label-sm text-[9px] text-on-surface-variant mt-2 font-mono">
                  DOI: 10.1007/978-3-030-01234-2_1
                </span>
              </div>

              {/* Citation 3 */}
              <div className="flex flex-col bg-surface-container p-space-sm rounded border border-surface-container-highest/30">
                <span className="font-label-sm text-[9.5px] text-primary-container font-mono uppercase font-bold">
                  [3] Visual Explanations (Grad-CAM)
                </span>
                <p className="font-body-sm text-[11px] text-on-surface mt-1 leading-snug font-sans">
                  Selvaraju, R. R., Cogswell, M., Das, A., Vedaldi, A., Parikh, D., &amp; Batra, D. (2017). Grad-CAM: Visual Explanations from Deep Networks via Gradient-Based Localization. In <em>IEEE ICCV</em>, pp. 618–626.
                </p>
                <span className="font-label-sm text-[9px] text-on-surface-variant mt-2 font-mono">
                  DOI: 10.1109/ICCV.2017.74
                </span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </Shell>
  );
}
