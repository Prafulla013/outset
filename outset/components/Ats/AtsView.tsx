'use client'

import { useMemo, useState } from 'react'
import { analyzeKeywords, extractAst, runDiagnostics } from '@/lib/ats'
import { renderPdf } from '@/lib/pdf/client'
import { useStudio } from '@/lib/store'
import type { CheckStatus } from '@/types/resume'

const STATUS_STYLES: Record<CheckStatus, string> = {
  pass: 'bg-emerald-100 text-emerald-800',
  warn: 'bg-amber-100 text-amber-800',
  fail: 'bg-red-100 text-red-800'
}

export function AtsView() {
  const doc = useStudio((state) => state.doc)
  const pageCount = useStudio((state) => state.pageCount)
  const parsed = useStudio((state) => state.report)
  const setReport = useStudio((state) => state.setReport)
  const jobDescription = useStudio((state) => state.jobDescription)
  const setJobDescription = useStudio((state) => state.setJobDescription)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const live = useMemo(() => runDiagnostics(doc, null, pageCount), [doc, pageCount])
  const report = parsed ?? live
  const keywords = useMemo(
    () => (jobDescription.trim().length > 40 ? analyzeKeywords(jobDescription, doc) : null),
    [jobDescription, doc]
  )

  const parsePdf = async () => {
    setBusy(true)
    setError('')
    try {
      const ast = await extractAst(await renderPdf(doc))
      setReport(runDiagnostics(doc, ast, pageCount))
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Parsing failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4">
      <section className="surface space-y-4 p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl tracking-tight">ATS check</h2>
          <span className="font-display text-5xl tabular-nums text-brand">{report.score}<span className="text-lg text-ink/35">/100</span></span>
        </div>
        <button type="button" className="btn btn-primary h-12 w-full" disabled={busy} onClick={() => void parsePdf()}>
          {busy ? 'Parsing PDF…' : parsed ? 'Parse again' : 'Parse exported PDF'}
        </button>
        {error && <p className="text-sm text-red-700">{error}</p>}
        <ul className="space-y-3">
          {report.checks.map((item) => (
            <li key={item.id} className="flex gap-3 text-sm">
              <span className={`mt-0.5 h-fit w-12 shrink-0 rounded-md py-0.5 text-center text-xs font-semibold ${STATUS_STYLES[item.status]}`}>{item.status}</span>
              <span>
                <span className="font-medium">{item.label}</span>
                <span className="block text-ink/65">{item.detail}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {parsed?.ast && (
        <details className="surface p-5">
          <summary className="cursor-pointer text-lg font-semibold">Parsed text tree</summary>
          <div className="mt-4 max-h-80 space-y-3 overflow-auto">
            {parsed.ast.pages.map((page) => (
              <div key={page.page}>
                <p className="mb-1 text-xs font-semibold text-ink/60">Page {page.page}</p>
                <pre className="whitespace-pre-wrap font-mono text-xs leading-5">
                  {page.lines.map((line) => `${line.columnLike ? '‖' : ' '} ${line.segments.map((segment) => segment.text).join('  ⟂  ')}`).join('\n')}
                </pre>
              </div>
            ))}
          </div>
        </details>
      )}

      <section className="surface space-y-4 p-5">
        <h2 className="font-display text-2xl tracking-tight">Job description match</h2>
        <textarea
          className="input h-40 resize-y"
          placeholder="Paste the job description here"
          value={jobDescription}
          onChange={(event) => setJobDescription(event.target.value)}
        />
        {keywords && (
          <div className="space-y-4 text-sm">
            <p>
              Keyword coverage <span className="text-lg font-semibold text-brand">{Math.round(keywords.coverage * 100)}%</span>
            </p>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink/55">Missing from your resume</p>
              <div className="flex flex-wrap gap-1.5">
                {keywords.missing.map((item) => (
                  <span key={item.term} className="rounded-full bg-brand-soft px-2.5 py-1 text-xs">
                    {item.term} ×{item.jobCount}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink/55">Already covered</p>
              <div className="flex flex-wrap gap-1.5">
                {keywords.matched.map((item) => (
                  <span key={item.term} className="rounded-full bg-linen px-2.5 py-1 text-xs">
                    {item.term} ×{item.resumeCount}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
