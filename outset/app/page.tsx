'use client'

import { useEffect, useState } from 'react'
import { AtsView } from '@/components/Ats/AtsView'
import { ContentView } from '@/components/Content/ContentView'
import { Footer } from '@/components/Footer'
import { TemplateGallery } from '@/components/Gallery/TemplateGallery'
import { Inspector } from '@/components/Inspector'
import { OverviewView } from '@/components/Overview/OverviewView'
import { PreviewPane } from '@/components/Preview/PreviewPane'
import { Rail, type View } from '@/components/Rail'
import { StyleView } from '@/components/Style/StyleView'
import { Toolbar } from '@/components/Toolbar'
import { startSessionGuard } from '@/lib/session'
import { useStudio } from '@/lib/store'

export default function Page() {
  const hydrated = useStudio((state) => state.hydrated)
  const hydrate = useStudio((state) => state.hydrate)
  const arrival = useStudio((state) => state.arrival)
  const notice = useStudio((state) => state.notice)
  const setNotice = useStudio((state) => state.setNotice)
  const [view, setView] = useState<View>('write')

  useEffect(() => {
    void hydrate()
  }, [hydrate])

  useEffect(() => {
    if (!hydrated) return
    if (arrival === 'restored') setNotice('Welcome back. Your work from a moment ago was restored.')
    if (arrival === 'expired') setNotice('Your previous session expired after 2 minutes, so Outset started fresh.')
    return startSessionGuard()
  }, [hydrated, arrival, setNotice])

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 5000)
    return () => clearTimeout(timer)
  }, [notice, setNotice])

  if (!hydrated) {
    return (
      <div className="grid h-screen place-items-center">
        <img src="/outset-logo.png" alt="Outset" className="h-12 w-auto animate-pulse" />
      </div>
    )
  }

  const editing = view === 'write' || view === 'style' || view === 'check'

  return (
    <div className="flex h-screen flex-col">
      <div className="flex min-h-0 flex-1">
        <Rail view={view} onView={setView} />
        <div className="flex min-w-0 flex-1 flex-col">
          <Toolbar view={view} onView={setView} />
          <div className="flex min-h-0 flex-1">
            {view === 'home' && <OverviewView onOpen={setView} />}
            {view === 'templates' && <TemplateGallery onView={setView} />}
            {view === 'write' && <ContentView />}
            {view === 'style' && <StyleView onView={setView} />}
            {view === 'check' && (
              <Inspector title="ATS check" subtitle="See your resume the way applicant systems do">
                <AtsView />
              </Inspector>
            )}
            {editing && <PreviewPane />}
          </div>
        </div>
      </div>
      <Footer />

      {notice && (
        <p role="status" className="fixed bottom-14 left-1/2 z-50 max-w-lg -translate-x-1/2 rounded-xl bg-ink px-6 py-3.5 text-center text-sm font-medium text-white shadow-lift">
          {notice}
        </p>
      )}
    </div>
  )
}
