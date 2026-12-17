import { CheckCircle2, AlertCircle } from "lucide-react"
import { useData } from "../../context/DataContext"
import "./Toast.css"
export default function Toast() {
  const { notice } = useData()
  if (!notice) return null
  const Icon = notice.type === "error" ? AlertCircle : CheckCircle2
  return (
    <div className={`toast ${notice.type}`}>
      <Icon size={19} />
      {notice.message}
    </div>
  )
}
