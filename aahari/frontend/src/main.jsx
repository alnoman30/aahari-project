import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import { SettingsProvider } from './context/SettingsContext'
import '@fontsource-variable/playfair-display/wght.css'
import '@fontsource-variable/playfair-display/wght-italic.css'
import '@fontsource-variable/jost/wght.css'
import './index.css'

createRoot(document.getElementById('root')).render(
    <BrowserRouter>
      <SettingsProvider>
        <AuthProvider>
          <CartProvider>
            <App />
            <Toaster
              position="top-center"
              toastOptions={{
                style: { borderRadius: 0, background: '#000', color: '#fff', fontSize: 14 },
              }}
            />
          </CartProvider>
        </AuthProvider>
      </SettingsProvider>
    </BrowserRouter>
)
