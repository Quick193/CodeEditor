import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Layout from './Layout'
import IDE from './pages/IDE'
import ErrorBoundary from './components/ErrorBoundary'

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<IDE />} />
          </Routes>
        </Layout>
      </Router>
    </ErrorBoundary>
  )
}

export default App

