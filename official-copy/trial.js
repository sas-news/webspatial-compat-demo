// Watches Meta's sample from outside and reports to keyboard-test.html.
// `?empty` is the only change to its behaviour: the field starts without text.
(() => {
  const empty = new URLSearchParams(location.search).has('empty')
  const id = empty ? '2' : '1'
  const KEY = 'demo:keyboard-test-2'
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
    let shown = false, inputs = 0, ended = false
    document.addEventListener('input', () => { inputs += 1 }, true)
    session.addEventListener('selectstart', () => {
      const field = document.querySelector('body > input')
      if (empty && field && !inputs) field.value = ''
    })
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
      record(inputs ? `○ 届いた（${inputs}回）` : shown ? '× 届かない' : '× キーボードが出ない')
      setTimeout(() => { location.href = '../keyboard-test.html' }, 1500)
    })
    return session
  }
})()
