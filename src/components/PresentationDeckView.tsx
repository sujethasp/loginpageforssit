import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  FileText,
  LayoutGrid,
  Loader2,
} from 'lucide-react';
import {
  PRESENTATION_META,
  PRESENTATION_SLIDES,
  type PresentationSlide,
} from '../shared/presentationData';

interface PresentationDeckViewProps {
  onBack: () => void;
  backLabel: string;
}

const SSIT_LOGO_PATH = '/assets/aistudio/images_9fbfbdae.png';

function SlideCanvas({ slide, total }: { slide: PresentationSlide; total: number }) {
  if (slide.layout === 'title') {
    return (
      <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-xl bg-slate-950 p-7 text-white sm:p-11">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1.5 bg-blue-600"
        />

        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white p-1.5">
            <img
              src={SSIT_LOGO_PATH}
              alt="Sri Siddhartha Institute of Technology logo"
              referrerPolicy="no-referrer"
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <p className="text-sm font-semibold text-blue-300">
              {PRESENTATION_META.institution}
            </p>
            <p className="text-xs text-slate-300">
              Full-Stack Project Architecture & Implementation Walkthrough
            </p>
          </div>
        </div>

        <div className="my-6 space-y-3">
          <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl [text-wrap:balance]">
            {slide.title}
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-lg">
            {slide.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {(slide.stats ?? []).map((stat) => (
            <div
              key={stat.label}
              className="rounded-lg border border-slate-800 bg-slate-900/90 p-4"
            >
              <p className="text-xs font-semibold text-blue-300">{stat.label}</p>
              <p className="mt-1 font-display text-lg font-semibold text-white">
                {stat.value}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                {stat.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white p-6 text-slate-900 sm:p-9">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-blue-700" />

      {/* Slide Header */}
      <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-blue-700">{slide.section}</p>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl [text-wrap:balance]">
            {slide.title}
          </h2>
          <p className="mt-1 text-sm text-slate-600">{slide.subtitle}</p>
        </div>
        <img
          src={SSIT_LOGO_PATH}
          alt="SSIT crest"
          referrerPolicy="no-referrer"
          className="hidden h-11 w-11 shrink-0 object-contain sm:block"
        />
      </div>

      {/* Slide Body */}
      <div className="my-6 flex-1">
        {slide.layout === 'bullets-cards' && (
          <div className="space-y-6">
            {slide.bullets && slide.bullets.length > 0 && (
              <ul className="space-y-2.5 text-sm leading-relaxed text-slate-700">
                {slide.bullets.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-700"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            )}

            <div
              className={`grid grid-cols-1 gap-4 ${
                (slide.cards?.length ?? 0) >= 4
                  ? 'sm:grid-cols-2 lg:grid-cols-4'
                  : 'sm:grid-cols-3'
              }`}
            >
              {(slide.cards ?? []).map((card) => (
                <div
                  key={card.title}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-4"
                >
                  <h3 className="font-display text-sm font-semibold text-slate-950">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {card.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {slide.layout === 'flow' && (
          <div className="space-y-6">
            <div
              className={`grid grid-cols-1 gap-3 ${
                (slide.flowSteps?.length ?? 0) === 4
                  ? 'md:grid-cols-4'
                  : 'md:grid-cols-3'
              }`}
            >
              {(slide.flowSteps ?? []).map((item, idx) => (
                <div
                  key={item.step}
                  className={`rounded-lg border p-4 ${
                    idx === 0
                      ? 'border-blue-200 bg-blue-50/70'
                      : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <p className="font-mono text-xs font-semibold text-blue-700">
                    {item.step}
                  </p>
                  <h3 className="mt-1 font-display text-base font-semibold text-slate-950">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>

            {slide.bullets && slide.bullets.length > 0 && (
              <ul className="space-y-2 rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-700">
                {slide.bullets.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <ArrowRight
                      className="mt-1 h-3.5 w-3.5 shrink-0 text-blue-700"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {slide.layout === 'table' && slide.table && (
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs sm:text-sm">
              <thead className="bg-slate-900 text-white">
                <tr>
                  {slide.table.headers.map((header) => (
                    <th
                      key={header}
                      scope="col"
                      className="px-4 py-2.5 font-semibold whitespace-nowrap"
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {slide.table.rows.map((row, rIdx) => (
                  <tr key={row[0]} className={rIdx % 2 === 1 ? 'bg-slate-50/70' : ''}>
                    {row.map((cell, cIdx) => (
                      <td
                        key={`${row[0]}-${cIdx}`}
                        className={`px-4 py-2.5 ${
                          cIdx === 0
                            ? 'font-mono text-xs font-semibold text-slate-950 whitespace-nowrap'
                            : cIdx === 1
                              ? 'font-mono text-xs text-slate-700 whitespace-nowrap'
                              : 'text-slate-700'
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {slide.layout === 'code-explain' && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="overflow-hidden rounded-lg border border-slate-800 bg-slate-950 p-4 text-slate-100 lg:col-span-7">
              {slide.codeTitle && (
                <p className="mb-3 font-mono text-xs font-medium text-blue-300">
                  {slide.codeTitle}
                </p>
              )}
              <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-slate-200">
                <code>{slide.codeSnippet}</code>
              </pre>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 lg:col-span-5">
              <h3 className="font-display text-base font-semibold text-slate-950">
                Key Implementation Points
              </h3>
              <ul className="mt-3 space-y-3 text-sm leading-relaxed text-slate-700">
                {(slide.bullets ?? []).map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-700"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {slide.layout === 'two-column' && (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {[slide.leftColumn, slide.rightColumn].map(
              (col) =>
                col && (
                  <div
                    key={col.heading}
                    className="rounded-lg border border-slate-200 bg-slate-50 p-5"
                  >
                    <h3 className="border-b border-slate-200 pb-3 font-display text-base font-semibold text-slate-950">
                      {col.heading}
                    </h3>
                    <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700">
                      {col.points.map((point) => (
                        <li key={point} className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-700"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )
            )}
          </div>
        )}
      </div>

      {/* Slide Footer */}
      <div className="flex items-center justify-between border-t border-slate-200 pt-3 text-xs text-slate-500">
        <span>
          {PRESENTATION_META.title} · {PRESENTATION_META.institution}
        </span>
        <span className="font-mono tabular-nums">
          Slide {slide.id} of {total}
        </span>
      </div>
    </div>
  );
}

export function PresentationDeckView({ onBack, backLabel }: PresentationDeckViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showOverview, setShowOverview] = useState(false);
  const [showScript, setShowScript] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const totalSlides = PRESENTATION_SLIDES.length;
  const activeSlide = PRESENTATION_SLIDES[currentIndex];

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (showOverview) return;
      if (event.key === 'ArrowRight' || event.key === 'PageDown') {
        setCurrentIndex((prev) => Math.min(totalSlides - 1, prev + 1));
      } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
        setCurrentIndex((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showOverview, totalSlides]);

  const handleDownloadPptx = async () => {
    setDownloading(true);
    setDownloadError(null);
    try {
      const response = await fetch('/api/presentation/pptx');
      if (!response.ok) {
        throw new Error('Could not generate the PowerPoint file.');
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = PRESENTATION_META.fileName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (error: unknown) {
      setDownloadError(
        error instanceof Error
          ? error.message
          : 'Unable to download PowerPoint file right now.'
      );
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(activeSlide.presenterScript);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      {/* 3-Zone Top Bar */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:gap-6 sm:px-8">
          <div className="flex items-center gap-2 shrink-0 min-w-0">
            <img
              src={SSIT_LOGO_PATH}
              alt="SSIT logo"
              referrerPolicy="no-referrer"
              className="h-8 w-8 object-contain shrink-0"
            />
            <span className="font-display text-base sm:text-lg font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
              SSIT Login Page
            </span>
          </div>

          <nav
            aria-label="Presentation controls"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-slate-600 hover:text-slate-950 whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{backLabel}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowOverview((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                showOverview
                  ? 'font-semibold text-blue-700'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              <span>{showOverview ? 'Slide Stage' : 'All 12 Slides'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowScript((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                showScript
                  ? 'font-semibold text-blue-700'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>{showScript ? 'Hide Script' : 'Show Script'}</span>
            </button>
          </nav>

          <button
            type="button"
            onClick={handleDownloadPptx}
            disabled={downloading}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-blue-700 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 disabled:opacity-65 whitespace-nowrap shrink-0 sm:px-4 sm:text-sm"
          >
            {downloading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Preparing…</span>
              </>
            ) : (
              <>
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="sm:hidden">Download .pptx</span>
                <span className="hidden sm:inline">Download PowerPoint (.pptx)</span>
              </>
            )}
          </button>
        </div>

        {/* Mobile Secondary Controls */}
        <div className="flex items-center justify-between gap-4 border-t border-slate-100 px-5 py-2.5 text-xs font-medium md:hidden">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1 text-slate-700 whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{backLabel}</span>
          </button>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setShowOverview((prev) => !prev)}
              className="text-slate-700 whitespace-nowrap"
            >
              {showOverview ? 'Slide Stage' : 'All 12 Slides'}
            </button>
            <button
              type="button"
              onClick={() => setShowScript((prev) => !prev)}
              className="text-slate-700 whitespace-nowrap"
            >
              {showScript ? 'Hide Script' : 'Show Script'}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-5 py-7 sm:px-8">
        {downloadError && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {downloadError}
          </div>
        )}

        {showOverview ? (
          <section aria-label="All presentation slides" className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h1 className="font-display text-2xl font-semibold text-slate-950">
                Complete Slide Deck Overview
              </h1>
              <p className="text-sm text-slate-600">
                Select any slide to inspect its layout and presenter explanation script.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {PRESENTATION_SLIDES.map((slide, idx) => {
                const isSelected = idx === currentIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => {
                      setCurrentIndex(idx);
                      setShowOverview(false);
                    }}
                    className={`flex flex-col justify-between rounded-xl border p-5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                      isSelected
                        ? 'border-blue-700 bg-white'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-blue-700">
                          {slide.section}
                        </span>
                        <span className="font-mono tabular-nums text-slate-500">
                          {String(slide.id).padStart(2, '0')} / {totalSlides}
                        </span>
                      </div>
                      <h2 className="mt-2 font-display text-base font-semibold text-slate-950">
                        {slide.title}
                      </h2>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {slide.subtitle}
                      </p>
                    </div>
                    <p className="mt-4 border-t border-slate-100 pt-2.5 text-xs text-slate-500 line-clamp-2">
                      {slide.presenterScript}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>
        ) : (
          <>
            {/* Navigation & Slide Progress Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <span className="font-mono font-semibold tabular-nums text-slate-950">
                  Slide {activeSlide.id} / {totalSlides}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeSlide.section}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                  disabled={currentIndex === 0}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCurrentIndex((prev) => Math.min(totalSlides - 1, prev + 1))
                  }
                  disabled={currentIndex === totalSlides - 1}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* 16:9 Slide Stage */}
            <div className="min-h-[480px] lg:aspect-[16/9]">
              <SlideCanvas slide={activeSlide} total={totalSlides} />
            </div>

            {/* Slide Jump Strip */}
            <div
              aria-label="Slide selector"
              className="flex items-center gap-1.5 overflow-x-auto pb-1"
            >
              {PRESENTATION_SLIDES.map((slide, idx) => {
                const isActive = idx === currentIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    aria-label={`Go to slide ${slide.id}: ${slide.title}`}
                    aria-current={isActive ? 'step' : undefined}
                    className={`min-h-[34px] rounded-md px-3 py-1.5 font-mono text-xs tabular-nums transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                      isActive
                        ? 'bg-slate-900 font-semibold text-white'
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {String(slide.id).padStart(2, '0')} · {slide.section}
                  </button>
                );
              })}
            </div>

            {/* Presenter Explanation POV Panel */}
            {showScript && (
              <section
                aria-label="Presenter explanation script"
                className="rounded-xl border border-slate-200 bg-white p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="font-display text-base font-semibold text-slate-950">
                      Presenter Explanation Script (Slide {activeSlide.id})
                    </h3>
                    <p className="text-xs text-slate-500">
                      Spoken explanation POV — also embedded as Speaker Notes in the downloadable .pptx file.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyScript}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy script</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="mt-4 text-sm leading-7 text-slate-700">
                  {activeSlide.presenterScript}
                </p>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
