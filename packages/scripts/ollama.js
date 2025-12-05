import { exec, execSync } from 'child_process'

try {
  execSync('ollama --version', { stdio: 'ignore' })
  console.log('[Ollama] Detectado. Iniciando servidor...')
} catch {
  console.error('\n' + '='.repeat(60))
  console.error('❌ ERROR: Ollama no está instalado en este sistema')
  console.error('='.repeat(60))
  console.error('\n📦 Instálalo desde: https://ollama.com/download\n')
  console.error('='.repeat(60))
  process.exit(1)
}

const processOllama = exec('ollama serve')

processOllama.stdout.on('data', (data) => {
  console.log('[Ollama]', data.trim())
})

processOllama.stderr.on('data', (data) => {
  console.error('[Ollama]', data.trim())
})
