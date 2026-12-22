// Standalone Google Apps Script. Only aggregate counts go in the shared Sheet.
const site = 'https://timcash.github.io'
const sheetId = '1MvwBBjxPvei4gVNY4z-5aGz48YDDkEVby_GZRner67o'

function doGet(e) {
  const id = e.parameter.id
  if (!uuid_(id)) return HtmlService.createHtmlOutput('Vote from the tour.')
  const ticket = Utilities.getUuid()
  CacheService.getScriptCache().put(ticket, id, 120)
  return HtmlService.createHtmlOutput(`<script>
    const site = '${site}', id = '${id}'
    function send(result) { window.top.postMessage({type:'module-vote',id,result},site) }
    function receive(event) {
      if (event.origin !== site || event.source !== window.top || event.data?.id !== id) return
      removeEventListener('message',receive)
      google.script.run.withSuccessHandler(send).withFailureHandler(()=>send(null))
        .vote('${ticket}',event.data)
    }
    addEventListener('message',receive)
    send('ready')
  </script>`).setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
}

function uuid_(s) {
  return typeof s==='string' && /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(s)
}

function vote(ticket, data) {
  if (!uuid_(ticket) || !data || !uuid_(data.id) || !uuid_(data.voter) ||
      typeof data.voted !== 'boolean' || !/^[a-z0-9-]{1,80}$/.test(data.module)) return null
  const lock = LockService.getScriptLock()
  lock.waitLock(10000)
  try {
    const cache = CacheService.getScriptCache()
    if (cache.get(ticket) !== data.id) return null
    cache.remove(ticket)
    const sheet = SpreadsheetApp.openById(sheetId).getSheetByName('Votes')
    const names = sheet.getRange('B6:C46').getValues()
    const index = names.findIndex(([area,name])=>{
      const key = area.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-')
      return key === data.module
    })
    if (index < 0) return null
    const store = PropertiesService.getScriptProperties()
    const prefix = data.module + ':'
    const key = prefix + data.voter
    if (data.voted) store.setProperty(key,'1')
    else store.deleteProperty(key)
    const count = store.getKeys().filter(k=>k.startsWith(prefix)).length
    sheet.getRange(6+index,5).setValue(count)
    SpreadsheetApp.flush()
    return {id:data.module,voted:data.voted}
  } finally {
    lock.releaseLock()
  }
}
