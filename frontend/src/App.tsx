import { BrowserRouter, Routes, Route } from 'react-router'
import { Dashboard } from './Dashboard'
import { Home } from './components/Home'
import { Project } from './components/Project'
import { TemplateEditor } from './components/TemplateEditor'
import './App.css'

function App() {

  return (
    <BrowserRouter>
      <section className="bg-black text-white">
        <Routes>
          <Route path="/" element={<Dashboard />}>
            <Route index element={<Home />} />
            <Route path="project/:id" element={<Project />} />
            <Route path="template/:id" element={<TemplateEditor />} />
          </Route>
        </Routes>
      </section>
    </BrowserRouter>
  )
}

export default App