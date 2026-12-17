import AppRoutes from "./routes/AppRoutes"
import { DataProvider } from "./context/DataContext"

export default function App() {
  return (
    <DataProvider>
      <AppRoutes />
    </DataProvider>
  )
}
