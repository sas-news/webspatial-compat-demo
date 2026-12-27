// Watches Meta's sample from outside and reports to keyboard-test.html.
// The only change to its behaviour: the session ends when the keyboard closes.
(() => {
  const id = '1'
  const KEY = 'demo:keyboard-test-3'
  const notes = []
  const focus = when => notes.push(`${when}:${document.hasFocus() ? 'focused' : 'not focused'}`)
  const record = text => {
    let results = {}
    try { results = JSON.parse(localStorage.getItem(KEY)) ?? {} } catch {}
    results[id] = `${text} / ${notes.join(', ')}`
    try { localStorage.setItem(KEY, JSON.stringify(results)) } catch {}
  }
  if (!navigator.xr) return
  const request = navigator.xr.requestSession
  navigator.xr.requestSession = async function (...args) {
    focus('click')
    let session
    try {
      session = await request.apply(this, args)
    } catch (error) {
      record(`開始できず ${error}`)
      throw error
    }
    focus('start')
    let shown = false, received = false, ended = false
    for (const type of ['focus', 'blur']) addEventListener(type, () => focus('changed'))
    document.addEventListener('input', event => {
      const { value } = event.target
      notes.push(`${event.inputType} length:${value.length}`)
      // The old text going away is not text that arrived.
      if (value && !'Click anywhere to show the system keyboard'.startsWith(value)) received = true
    }, true)
    session.addEventListener('visibilitychange', () => {
      if (session.visibilityState === 'visible-blurred') {
        shown = true
        focus('keyboard')
      } else if (session.visibilityState === 'visible' && shown) {
        focus('closed')
        setTimeout(() => { if (!ended) session.end() }, 1500)
      }
    })
    session.addEventListener('end', () => {
      ended = true
      record(received ? '○ 届いた' : shown ? '× 届かない' : '× キーボードが出ない')
      setTimeout(() => { location.href = '../keyboard-test.html' }, 1500)
    })
    return session
  }
})()
