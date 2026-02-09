import React from 'react'
import {createRoot} from 'react-dom/client'
import installPolyfills from './app/polyfills'
import {Starter} from './Starter.js'


installPolyfills()
displayApp()

function displayApp() {
  const container = document.getElementById('root')
  container.style.display = 'block'
  const root = createRoot(container)

  root.render(
    <React.StrictMode>
      <Starter/>
    </React.StrictMode>
  )
}