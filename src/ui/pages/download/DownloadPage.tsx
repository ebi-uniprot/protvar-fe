import { Navigate } from 'react-router'
import { ACTIVITY } from '../../../constants/BrowserPaths'

function DownloadPage() {
  return <Navigate to={`${ACTIVITY}?tab=downloads`} replace />
}

export default DownloadPage
