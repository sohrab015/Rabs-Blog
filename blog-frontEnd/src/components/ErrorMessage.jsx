import { AlertCircle, RotateCw } from 'lucide-react'

export default function ErrorMessage({ message, onRetry }) {
  return (
    <div className="notice notice-error" role="alert">
      <AlertCircle size={19} />
      <span>{message}</span>
      {onRetry && <button className="text-button" onClick={onRetry}><RotateCw size={15} /> Try again</button>}
    </div>
  )
}
