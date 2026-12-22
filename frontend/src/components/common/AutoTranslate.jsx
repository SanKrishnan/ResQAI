import { useEffect } from 'react'
import { useLanguage } from '../../context/LanguageContext'

// Translates visible English UI text throughout the application. Fixed labels
// already translated by LanguageContext are left untouched (non-Latin text).
const SKIP_TAGS = new Set([
  'SCRIPT', 'STYLE', 'NOSCRIPT', 'CODE', 'PRE', 'TEXTAREA', 'INPUT', 'OPTION',
  'SVG', 'PATH', 'CANVAS', 'IFRAME',
])

const isEnglishText = (value) => {
  const text = value?.trim()
  if (!text || !/[A-Za-z]/.test(text)) return false
  if (!/[A-Za-z]{2,}/.test(text)) return false
  return true
}

export default function AutoTranslate() {
  const { language, translateText } = useLanguage()

  useEffect(() => {
    if (language === 'en') return undefined

    let stopped = false
    let timer
    let scanning = false
    const originals = new Map()
    const translatedFor = new WeakMap()
    const cache = new Map()
    const pending = new Set()

    const translateNode = async (node) => {
      if (stopped || !node.isConnected) return
      const parent = node.parentElement
      if (!parent || parent.closest('[data-no-auto-translate]')) return
      if (SKIP_TAGS.has(parent.tagName) || parent.closest('svg,script,style,code,pre')) return

      const current = node.nodeValue
      if (!isEnglishText(current)) return

      if (!originals.has(node)) originals.set(node, current)
      const original = originals.get(node)
      if (!isEnglishText(original)) return
      if (translatedFor.get(node) === language) return

      const key = `${language}:${original.trim()}`
      if (pending.has(node)) return
      pending.add(node)

      try {
        let translated = cache.get(key)
        if (!translated) {
          translated = await translateText(original.trim())
          if (translated && translated !== original.trim()) cache.set(key, translated)
        }
        if (!stopped && node.isConnected && translated) {
          node.nodeValue = original.replace(original.trim(), translated)
          translatedFor.set(node, language)
        }
      } finally {
        pending.delete(node)
      }
    }

    const scan = async () => {
      if (stopped || scanning) return
      scanning = true
      try {
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
        const nodes = []
        while (walker.nextNode()) {
          const node = walker.currentNode
          if (isEnglishText(node.nodeValue)) nodes.push(node)
        }
        // Two concurrent requests keep the local CPU translation model responsive.
        const queue = nodes.slice(0, 60)
        const worker = async () => {
          while (queue.length && !stopped) await translateNode(queue.shift())
        }
        await Promise.all([worker(), worker()])
        for (const [node] of originals) {
          if (!node.isConnected) originals.delete(node)
        }
      } finally {
        scanning = false
      }
    }

    // Restore text previously translated into a different language.
    for (const [node, original] of originals) {
      if (node.isConnected && translatedFor.get(node)) {
        node.nodeValue = original
        translatedFor.delete(node)
      }
    }

    timer = window.setTimeout(scan, 120)
    const observer = new MutationObserver(() => {
      window.clearTimeout(timer)
      timer = window.setTimeout(scan, 180)
    })
    observer.observe(document.body, { childList: true, subtree: true, characterData: true })

    return () => {
      stopped = true
      window.clearTimeout(timer)
      observer.disconnect()
      for (const [node, original] of originals) {
        if (node.isConnected && translatedFor.get(node)) node.nodeValue = original
      }
    }
  }, [language, translateText])

  return null
}
