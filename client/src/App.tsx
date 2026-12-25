import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import PageShell from './components/PageShell'
import SmoothScroll from './components/SmoothScroll'
import AdminDashboard from './pages/AdminDashboard'
import Landing from './pages/Landing'
import Start from './pages/Start'

// Brings the audio recorder with it, so it loads only when someone opens it.
const CustomerCall = lazy(() => import('./pages/CustomerCall'))

function App() {
  return (
    <>
      <SmoothScroll />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/start" element={<Start />} />
        <Route
          path="/call"
          element={
            <PageShell
              title="Tell us what’s wrong"
              isWide
              intro="Record your problem in any of 10 Indian languages or English. Talket replies in the same language."
            >
              <Suspense fallback={<p role="status">Opening the recorder…</p>}>
                <CustomerCall />
              </Suspense>
            </PageShell>
          }
        />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route
          path="*"
          element={
            <PageShell title="This page doesn’t exist" intro="Use the Talket link above to go back to the start.">
              {null}
            </PageShell>
          }
        />
      </Routes>
    </>
  )
}

export default App
