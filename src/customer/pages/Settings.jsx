import { useDispatch, useSelector } from 'react-redux'
import SEO from '../../components/ui/SEO'
import { toggleTheme, setCurrency, setLanguage } from '../../redux/slices/uiSlice'

export default function Settings() {
  const { theme, currency, language } = useSelector((s) => s.ui)
  const dispatch = useDispatch()

  return (
    <>
      <SEO title="Settings" path="/account/settings" />
      <h1 className="section-title">Settings</h1>
      <div className="mt-6 max-w-md space-y-4">
        <div className="flex items-center justify-between">
          <span>Theme</span>
          <button type="button" className="btn-secondary" onClick={() => dispatch(toggleTheme())}>
            {theme === 'dark' ? 'Dark' : 'Light'}
          </button>
        </div>
        <label className="block">
          <span className="text-sm">Currency</span>
          <select className="input-field mt-1" value={currency} onChange={(e) => dispatch(setCurrency(e.target.value))}>
            <option value="EUR">EUR</option>
            <option value="USD">USD</option>
            <option value="GBP">GBP</option>
          </select>
        </label>
        <label className="block">
          <span className="text-sm">Language</span>
          <select className="input-field mt-1" value={language} onChange={(e) => dispatch(setLanguage(e.target.value))}>
            <option value="en">English</option>
            <option value="ga">Irish</option>
          </select>
        </label>
      </div>
    </>
  )
}
