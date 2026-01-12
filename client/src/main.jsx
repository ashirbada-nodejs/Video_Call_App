import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import {BrowserRouter} from "react-router-dom"
// import './index.css'
import { SocketProvider } from './context/SocketProvider.jsx'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
    <BrowserRouter>
      <SocketProvider>
        <App />
      </SocketProvider>
    </BrowserRouter>
)
