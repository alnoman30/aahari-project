import { createContext, useContext, useEffect, useState } from 'react'
import { api } from '../api/client'
import { defaultSettings } from '../config'

const SettingsContext = createContext({ settings: defaultSettings, setSettings: () => {} })
export const useSettings = () => useContext(SettingsContext)

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(defaultSettings)

  useEffect(() => {
    api
      .get('/settings')
      .then((s) => setSettings({ ...defaultSettings, ...s }))
      .catch(() => {})
  }, [])

  useEffect(() => {
    document.title = `${settings.site_name} — Fresh food, delivered`
  }, [settings.site_name])

  return (
    <SettingsContext.Provider value={{ settings, setSettings }}>{children}</SettingsContext.Provider>
  )
}
