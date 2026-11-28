import React from 'react'
import ReactDOM from 'react-dom/client'
import './styles/index.css'
import App from './App.jsx'
import { ContentProvider, loadContent } from './lib/content.jsx'
import { installClickTracking } from './lib/track.js'

const root = ReactDOM.createRoot(document.getElementById('root'))

loadContent()
  .then((content) => {
    installClickTracking()
    root.render(
      <React.StrictMode>
        <ContentProvider value={content}>
          <App />
        </ContentProvider>
      </React.StrictMode>,
    )
  })
  .catch((error) => {
    console.error(error)
    document.getElementById('root').textContent = 'Content could not be loaded. Please try again later.'
  })
