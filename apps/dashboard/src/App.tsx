import { useEffect } from "react"
import ProvidersWrapper from "@/providers/ProvidersWrapper"
import { APP_CONFIG } from "@/config/app.config"
import { Toaster } from "sonner"

const App = () => {
  useEffect(() => {
    document.title = APP_CONFIG.appName
  }, [])

  return (
    <>
      <ProvidersWrapper>
        <Toaster richColors position="top-center" />
      </ProvidersWrapper>
    </>
  )
}

export default App
