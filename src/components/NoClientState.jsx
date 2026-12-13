import { useNavigate } from 'react-router-dom'
import { Building2, Plus } from 'lucide-react'
import Card from './Card'
import Button from './Button'

// Shown on monitoring pages when the user has not added any client yet.
export default function NoClientState() {
  const navigate = useNavigate()
  return (
    <Card>
      <div className="flex flex-col items-center justify-center gap-3 py-14 text-center">
        <span className="rounded-full bg-slate-100 p-3 dark:bg-noc-panel2">
          <Building2 className="h-7 w-7 text-slate-400" />
        </span>
        <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">No client added yet</h3>
        <p className="max-w-md text-sm text-slate-500 dark:text-slate-400">
          Nothing is being monitored right now. Add your first ISP client, then add its devices —
          only what you add will ever be shown here.
        </p>
        <Button icon={Plus} onClick={() => navigate('/clients')}>Add your first client</Button>
      </div>
    </Card>
  )
}
