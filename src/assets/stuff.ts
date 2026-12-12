export function search(input: string) {
  const template = 'https://www.google.com/search?q=%s'
  try {
    // input is a valid URL:
    return new URL(input).toString()
  } catch {
    // Ignore invalid URL
  }

  try {
    const url = new URL(`http://${input}`)
    if (url.hostname.includes('.')) return url.toString()
  } catch {
    // Ignore invalid URL
  }

  return template.replace('%s', encodeURIComponent(input))
}

export function setFavicon(iconPath: string) {
  let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement
  if (!link) {
    link = document.createElement('link')
    link.rel = 'icon'
    document.head.appendChild(link)
  }
  link.href = iconPath
}

// const wispUrl = isBrowser
//   ? (location.protocol === 'https:' ? 'wss' : 'ws') + '://' + location.host + '/wisp/'
//   : 'ws://localhost/wisp/'
