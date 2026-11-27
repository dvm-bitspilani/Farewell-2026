import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { createChat } from './server/chat.ts'

function liveChat(): Plugin {
  return {
    name: 'farewell-live-chat',
    configureServer(server) {
      server.middlewares.use(createChat())
    },
    configurePreviewServer(server) {
      server.middlewares.use(createChat())
    },
  }
}

export default defineConfig({
  plugins: [react(), liveChat()],
})
